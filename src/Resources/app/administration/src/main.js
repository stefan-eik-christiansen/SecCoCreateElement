import deDE from './snippet/de-DE.json';
import enGB from './snippet/en-GB.json';
import sectionSelection from './section-selection.html.twig';
import navigator from './navigator.html.twig';
import element from './element.html.twig';
import config from './config.html.twig';
import block from './block.html.twig';
import preview from './preview.html.twig';
import defaultContent from './default-content.html.twig';
import './previews.css';

const { Component, Locale, Mixin, Service } = Shopware;
const type = 'sec-html-twig';
const blockComponent = `sw-cms-block-${type}`;
const defaultConfig = {
    content: { source: 'static', value: defaultContent.trim() },
    styles: { source: 'static', value: '' },
};
const sectionType = 'sec-minimal-markup';
const sectionLabel = 'sec-co-create-element.section';
const categoryLabel = 'sec-co-create-element.category';

Locale.extend('de-DE', deDE);
Locale.extend('en-GB', enGB);

Component.override('sw-cms-stage-section-selection', { template: sectionSelection });

Component.override('sw-cms-sidebar', {
    template: navigator,
    computed: {
        cmsBlockCategories() {
            const categories = this.$super('cmsBlockCategories');
            if (categories.some((category) => category.value === 'sec-elements')) {
                return categories.map((category) => (
                    category.value === 'sec-elements' ? { ...category, label: categoryLabel } : category
                ));
            }

            return [...categories, { value: 'sec-elements', label: categoryLabel }];
        },
    },
});

Component.override('sw-cms-page-form', {
    methods: {
        getSectionName(section) {
            if (section.type === sectionType && !section.name) {
                return this.$tc(sectionLabel);
            }

            return this.$super('getSectionName', section);
        },
    },
});

const elementMixin = Mixin.getByName('cms-element');

Component.register('sec-cms-el-html-twig', {
    template: element,
    compatConfig: Shopware.compatConfig,
    mixins: [elementMixin],
    created() {
        this.initElementConfig(type);
    },
});

Component.register('sec-cms-el-config-html-twig', {
    template: config,
    compatConfig: Shopware.compatConfig,
    mixins: [elementMixin],
    emits: ['element-update'],
    created() {
        this.initElementConfig(type);
    },
    methods: {
        updateConfig(key, value) {
            this.element.config[key].value = value;
            this.$emit('element-update', this.element);
        },
    },
});

Component.register(blockComponent, { template: block, compatConfig: Shopware.compatConfig });
Component.register('sec-cms-preview-html-twig', {
    template: preview,
    compatConfig: Shopware.compatConfig,
    data() {
        return { content: defaultContent.trim() };
    },
});

Service('cmsService').registerCmsElement({
    name: type,
    label: 'sec-co-create-element.element',
    component: 'sec-cms-el-html-twig',
    configComponent: 'sec-cms-el-config-html-twig',
    previewComponent: 'sec-cms-preview-html-twig',
    defaultConfig,
});

Service('cmsService').registerCmsBlock({
    name: type,
    label: 'sec-co-create-element.element',
    category: 'sec-elements',
    component: blockComponent,
    previewComponent: 'sec-cms-preview-html-twig',
    defaultConfig: {
        marginBottom: '0px',
        marginLeft: '0px',
        marginRight: '0px',
        marginTop: '0px',
        sizingMode: 'boxed',
    },
    slots: {
        content: {
            type,
            default: { config: defaultConfig },
        },
    },
});
