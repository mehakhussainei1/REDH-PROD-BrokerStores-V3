/**
 * @NApiVersion 2.x
 * @NModuleScope Public
 */
define(['N/search', 'N/log'], function (search, log) {
    'use strict';

    return {
        get: function (request) {
            try {
                var vendorId = request.parameters.brokerid;

                if (!vendorId) {
                    return { success: false, agents: [], message: 'Vendor ID missing' };
                }

                var agents = [];

                var partnerSearchObj = search.create({
                    type: "partner",
                    filters: [
                        ["internalid", "anyof", vendorId],
                        "AND",
                        ["contact.isinactive", "is", "F"] 
                    ],
                    columns: [
                        search.createColumn({
                            name: "internalid",
                            join: "contact",
                            label: "Contact ID"
                        }),
                        search.createColumn({
                            name: "entityid",
                            join: "contact",
                            label: "Name"
                        })
                    ]
                });

                var searchResultCount = partnerSearchObj.runPaged().count;
                log.debug("partnerSearchObj result count", searchResultCount);

                partnerSearchObj.run().each(function (result) {
                    var contactId = result.getValue({ name: 'internalid', join: 'contact' });
                    var contactName = result.getValue({ name: 'entityid', join: 'contact' });

                    if (contactId) {
                        agents.push({
                            id: contactId,
                            name: contactName
                        });
                    }
                    return true;
                });

                return {
                    success: true,
                    count: agents.length,
                    agents: agents
                };

            } catch (e) {
                log.error('Error in Broker Model', e.message);
                return { success: false, message: e.message };
            }
        }
    };
});
