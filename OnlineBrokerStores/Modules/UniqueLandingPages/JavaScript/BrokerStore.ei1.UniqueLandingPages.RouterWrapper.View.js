define('BrokerStore.ei1.UniqueLandingPages.RouterWrapper.View', [
    'PageType.Base.View',
    'BrokerStore.ei1.UniqueLandingPages.ReefHealth.View',
    'BrokerStore.ei1.UniqueLandingPages.Indipop.View',
    'BrokerStore.ei1.StandardPlansPage.View',
    'BrokerStore.ei1.SharedCustomPlans.View',
    'Backbone',
    'jQuery'
], function (
    PageTypeBaseView,
    ReefLandingPageView,
    IndipopLandingPageView,
    StandardPlansPageView,
    SharedCustomPlansView,
    Backbone,
    jQuery
) {
    'use strict';

    return Backbone.View.extend({

        initialize: function (options) {
            this.options = options;

            this.brokerId = options.routerArguments[0];
            this.uniqueIdentifier = options.routerArguments[1];
        },

        beforeShowContent: function () {

            this.brokerId = this.options.routerArguments[0];
            this.uniqueIdentifier = this.options.routerArguments[1];

            if (!this.brokerId) {
                Backbone.history.navigate('page-not-found', { trigger: true });
                return jQuery.Deferred().reject();
            }

            sessionStorage.setItem('broker_id', this.brokerId);
            sessionStorage.setItem('unique_identifier', this.uniqueIdentifier)

            // reef plans
            if (this.uniqueIdentifier === 'tertiary') {

                if (this.brokerId === "313828") {
                    this.activeView = new ReefLandingPageView(this.options);
                } 
                else if (this.brokerId === "311010") {
                    this.activeView = new IndipopLandingPageView(this.options);
                } 
                else {
                    Backbone.history.navigate('page-not-found', { trigger: true });
                    return jQuery.Deferred().reject();
                }

            } 

            // custom plans (for any broker)
            else if (this.uniqueIdentifier === 'secondary') {

                if (this.brokerId === "311010") {
                    this.activeView = new SharedCustomPlansView(this.options);
                } 
                else if (this.brokerId === "311516") {
                    this.activeView = new SharedCustomPlansView(this.options);
                } 
                else if (this.brokerId === "310500") {
                    this.activeView = new SharedCustomPlansView(this.options);
                } 
                else {
                    Backbone.history.navigate('page-not-found', { trigger: true });
                    return jQuery.Deferred().reject();
                }

            } 
            // standard plans (for any broker)
            else if (this.uniqueIdentifier === 'primary' && this.brokerId !== "313828") {
                this.activeView = new StandardPlansPageView(this.options);
            } 

            else {

                Backbone.history.navigate('page-not-found', { trigger: true });
                return jQuery.Deferred().reject();

            }

            this.template = this.activeView.template;

            return this.activeView.beforeShowContent
                ? this.activeView.beforeShowContent()
                : jQuery.Deferred().resolve();
        },

        render: function () {
            if (this.activeView) {
                this.activeView.render();
                this.$el.html(this.activeView.$el);
            }
        }
    });
});
