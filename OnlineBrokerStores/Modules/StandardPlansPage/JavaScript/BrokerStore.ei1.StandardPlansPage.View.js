define('BrokerStore.ei1.StandardPlansPage.View', [
    'brokerstore_standard_plans_page_view.tpl',
    'Backbone',
    'jQuery'
], function (
    brokerstore_standard_plans_page_view_tpl,
    Backbone,
    jQuery
) {
    'use strict';

    return Backbone.View.extend({

        template: brokerstore_standard_plans_page_view_tpl,

            beforeShowContent: function () {
            var self = this;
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
                var apiUrl = '/api/items?fieldset=details&commercecategoryname=Standard Plans';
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
            // Save current selections
            this.selectedAge = jQuery('#ageRangeSelect').val();
            this.selectedCoverage = jQuery('#coverageSelect').val();

            this.itemsDatarender(this.selectedAge, this.selectedCoverage);
            this.render();

            // Re-set the dropdown values after render
            jQuery('#ageRangeSelect').val(this.selectedAge);
            jQuery('#coverageSelect').val(this.selectedCoverage);
        },    

        itemsDatarender: function (ageRange, coverage) {
            if (this.itemsData && this.itemsData.items) {

                var allItems = this.itemsData.items;

                var matchedItems = allItems.filter(function (item) {
                    return item.custitem_ei1_age_band === ageRange &&
                        item.custitem_ei1_fam_tier_comp_code === coverage;
                });

                matchedItems.sort(function (a, b) {
                    return parseInt(a.pricelevel5) - parseInt(b.pricelevel5);
                });

                this.matchedItems = matchedItems;

                // if (flag === true) {
                //     for (var i = 0; i < matchedItems.length; i++) {
                //         $("#itemname-" + i).html(matchedItems[i].storedisplayname2);
                //         $("#price-" + i).html(matchedItems[i].pricelevel5_formatted);
                //         $("#description-" + i).html(matchedItems[i].storedetaileddescription);
                //     }
                // }

            } else {
                console.warn('Missing data for rendering.');
            }
        },

        getContext: function () {
            return {
                matchedItems: this.matchedItems
            };
        
        }

    });
});

