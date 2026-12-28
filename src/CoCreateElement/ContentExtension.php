<?php declare(strict_types=1);

namespace Sec\CoCreateElement;

use Psr\Log\LoggerInterface;
use Shopware\Core\Content\Cms\Aggregate\CmsSlot\CmsSlotEntity;
use Shopware\Core\Content\Cms\CmsPageEntity;
use Twig\Environment;
use Twig\Error\Error;
use Twig\Extension\AbstractExtension;
use Twig\Extension\SandboxExtension;
use Twig\Loader\ArrayLoader;
use Twig\Sandbox\SecurityPolicy;
use Twig\TwigFunction;

final class ContentExtension extends AbstractExtension
{
    private const SLOT_TYPE = 'sec-html-twig';

    private readonly Environment $renderer;

    public function __construct(private readonly LoggerInterface $logger)
    {
        $this->renderer = new Environment(new ArrayLoader(), [
            'autoescape' => 'html',
            'cache' => false,
        ]);

        $this->renderer->addExtension(new SandboxExtension(new SecurityPolicy(
            ['for', 'if', 'set'],
            ['default', 'e', 'escape', 'first', 'join', 'last', 'length', 'lower', 'replace', 'trim', 'upper'],
            [],
            [],
            [],
        ), true));
    }

    public function getFunctions(): array
    {
        return [
            new TwigFunction('sec_co_create_html', $this->render(...), ['is_safe' => ['html']]),
            new TwigFunction('sec_co_create_styles', $this->styles(...)),
        ];
    }

    public function render(CmsSlotEntity $slot): string
    {
        $source = $this->readConfig($slot, 'content');
        if ($source === '') {
            return '';
        }

        try {
            return $this->renderer->createTemplate($source)->render([
                'elementId' => $slot->getId(),
            ]);
        } catch (Error $exception) {
            $this->logger->warning('SEC HTML & Twig template could not be rendered.', [
                'slotId' => $slot->getId(),
                'errorType' => $exception::class,
                'line' => $exception->getTemplateLine(),
            ]);

            return '';
        }
    }

    /** @return list<string> */
    public function styles(?CmsPageEntity $page): array
    {
        $styles = [];

        foreach ($page?->getSections() ?? [] as $section) {
            foreach ($section->getBlocks() ?? [] as $block) {
                foreach ($block->getSlots() ?? [] as $slot) {
                    if ($slot->getType() !== self::SLOT_TYPE) {
                        continue;
                    }

                    $css = trim($this->readConfig($slot, 'styles'));
                    if ($css !== '') {
                        // Escape the opening angle bracket of a potential HTML style end tag in CSS syntax.
                        $styles[] = preg_replace('~<(?=/style)~i', '\\\\3C ', $css) ?? '';
                    }
                }
            }
        }

        return $styles;
    }

    private function readConfig(CmsSlotEntity $slot, string $key): string
    {
        $config = $slot->getFieldConfig()->get($key);
        $value = $config?->getValue();

        return is_string($value) ? $value : '';
    }
}
