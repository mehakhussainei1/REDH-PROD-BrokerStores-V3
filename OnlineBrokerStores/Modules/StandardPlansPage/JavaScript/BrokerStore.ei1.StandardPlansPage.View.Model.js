define('BrokerStore.ei1.StandardPlansPage.View.Model',
[
    'SCModel',
    'Utils'
],
function
(
    SCModelModule,
    Utils
) {
    'use strict';

    var SCModel = SCModelModule.SCModel;
 
    function StandardPlansPageModel () {
        SCModel.call(this);
 
        this.urlRoot = function urlRoot () {
            return Utils.getAbsoluteUrl(
                getExtensionAssetsPath(
                    "Modules/UniqueLandingPages/SuiteScript2/BrokerStore.ei1.UniqueLandingPages.ReefHealth.Service.ss"
                ), true
            )
        }
    }
 
    StandardPlansPageModel.prototype = Object.create(SCModel.prototype);
    StandardPlansPageModel.prototype.constructor = StandardPlansPageModel;
 
    return StandardPlansPageModel
})
