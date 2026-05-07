define('BrokerStore.ei1.UniqueLandingPages.ReefHealth.View', [
    'PageType.Base.View',
    'brokerstore_reefhealth_unique_landing_page.tpl',
    'jQuery'
], function (
    PageTypeBaseView,
    brokerstore_reefhealth_unique_landing_page_tpl,
    jQuery
) {
    'use strict';

    return PageTypeBaseView.PageTypeBaseView.extend({
        template: brokerstore_reefhealth_unique_landing_page_tpl,

        beforeShowContent: function () {
            var self = this;
            var container = self.options.container;
            var layOut = container.getComponent("Layout");
            // sessionStorage.setItem('broker', 'reef');
            var brokerId = self.options.routerArguments[0];  // gives 313828
            sessionStorage.setItem('broker_id', brokerId);


            var deferred = jQuery.Deferred();
            var ageRange = "18-44";
            var coverage = "PM";

            fetchItemDetails()
                .then(function (itemsData) {
                    self.itemsData = itemsData;
                    self.itemsDatarender(ageRange, coverage, false);
                    deferred.resolve();

                })
                .catch(function (error) {
                    console.error('Error fetching item details:', error);
                    self.itemsData = [];
                    deferred.resolve();
                });

            return deferred;

            function fetchItemDetails() {
                var apiUrl = '/api/items?fieldset=details&commercecategoryname=Reef Plans';
                return fetch(apiUrl)
                    .then(function (response) {
                        if (!response.ok) {
                            throw new Error('Network response was not ok');
                        }
                        return response.json();
                    });
            }
        },

        getEvents: function () {
            return {
                'change #ageRangeSelect': 'getdetails',
                'change #coverageSelect': 'getdetails',
            };
        },

        getdetails: function () {
            var ageRange = jQuery('#ageRangeSelect').val();
            var coverage = jQuery('#coverageSelect').val();
            this.itemsDatarender(ageRange, coverage, true);
        },

        itemsDatarender: function (ageRange, coverage, flag) {
            if (ageRange && coverage) {

                var allItems = this.itemsData.items;

                var matchedItems = allItems.filter(function (item) {

                    var brokers = item.custitem_ei1_broker || "";

                    var brokerMatch = false;

                    if (typeof brokers === "string") {

                        var brokerArray = brokers.split(",");

                        brokerMatch = brokerArray.some(function (broker) {
                            return broker.trim() === "1159 Reef Health";
                        });

                    }

                    return item.custitem_ei1_age_band === ageRange &&
                        item.custitem_ei1_fam_tier_comp_code === coverage &&
                        brokerMatch;
                });

                this.matchedItems = matchedItems;
                matchedItems.sort(function (a, b) {
                    return parseInt(a.pricelevel5) - parseInt(b.pricelevel5);
                });

                if (flag === true) {
                    for (var i = 0; i < matchedItems.length; i++) {
                        $("#itemname-" + i).html(matchedItems[i].storedisplayname2);
                        $("#price-" + i).html(matchedItems[i].pricelevel5_formatted);
                        $("#description-" + i).html(matchedItems[i].storedetaileddescription);
                    }
                }
            } else {
                console.warn('Both age range and coverage must be selected.');
            }
        },

        getContext: function () {
            return {
                matchedItems: this.matchedItems
            };
        }
    });
});

