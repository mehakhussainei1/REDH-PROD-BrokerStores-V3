define('BrokerStore.ei1.SharedCustomPlans.View', [
    'PageType.Base.View',
    'brokerstore_shared_custom_plans_view.tpl'
], function (
    PageTypeBaseView,
    brokerstore_shared_custom_plans_view_tpl
) {
    'use strict';

    return PageTypeBaseView.PageTypeBaseView.extend({
        template: brokerstore_shared_custom_plans_view_tpl,
        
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
                var apiUrl = '/api/items?fieldset=details&commercecategoryname=High IMR Plans';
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

            } else {
                console.warn('Missing data for rendering.');
            }
        },

        getContext: function () {
            return {
                matchedItems: this.matchedItems,
                // Pass the current selections back to the template
                selectedAge: jQuery('#ageRangeSelect').val() || "18-44",
                selectedCoverage: jQuery('#coverageSelect').val() || "PM"
            };
        
        }
    });
});
