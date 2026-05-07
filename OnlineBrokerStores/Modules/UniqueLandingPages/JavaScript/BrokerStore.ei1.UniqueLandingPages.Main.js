define('BrokerStore.ei1.UniqueLandingPages.Main', [
    'BrokerStore.ei1.UniqueLandingPages.RouterWrapper.View',
    'BrokerStore.ei1.BrokerAgents.Main.View'
], function (
    UniqueLandingPagesRouterWrapperView,
    BrokerAgentsView

) {
    'use strict';

    var BROKER_CONFIG = {
        "313828": {
            name: "reef",
            header: "#reef-header",
            footer: "#reef-footer",
            contact: "#reef-contact",
            color: "pink",
            headerlogo: "#reef-logo"
        },
        "311010": {
            name: "indipop",
            header: "#indipop-header",
            footer: "#indipop-footer",
            contact: "#indipop-contact",
            color: "blue"
        }
    };
    return {
        mountToApp: function (container) {

            var layout = container.getComponent('Layout');
            var cart = container.getComponent('Cart');
            var environment = container.getComponent('Environment');
            var baseUrl = environment.getSiteSetting().touchpoints.home;
            var checkout = container.getComponent('Checkout');

            // Inject broker agent view into checkout and store selected/manual agent value in sessionStorage
            if (checkout) {
                checkout.addChildView(
                    'BrokerStore.ei1.BrokerAgents.Main.View', function () {
                        return new BrokerAgentsView();
                    });
            }

            jQuery(document).on('change', '#reef-agent', function () {
                var selectedName = jQuery(this).find('option:selected').text();
                var selectedId = jQuery(this).val();

                if (selectedId === "" || selectedId === "Select an Agent") {
                    sessionStorage.removeItem('selected_reef_agent');
                } else {

                    sessionStorage.setItem('selected_reef_agent', selectedName);
                }
            });

            jQuery(document).on('blur', '#redh-agent-manual', function () {
                var val = jQuery(this).val();
                sessionStorage.setItem('selected_reef_agent', val);
            });

            // On continue button click, send stored agent, broker, and source URL data from sessionStorage to NetSuite cart fields
            jQuery(document).on('click', '#order-wizard-step-button-continue', function () {
                var cartFields = [
                    {
                        sessionKey: 'selected_reef_agent',
                        fieldId: 'custbody_ei1_reef_agent'
                    },
                    {
                        sessionKey: 'sourceUrl',
                        fieldId: 'custbody_ei1_source_url'
                    },
                    {
                        sessionKey: 'broker_id',
                        fieldId: 'custbody_ei1_broker'
                    }
                ];

                cartFields.forEach(function (field) {
                    var value = sessionStorage.getItem(field.sessionKey);
                    if (value) {
                        cart.setTransactionBodyField({
                            fieldId: field.fieldId,
                            type: 'string',
                            value: value
                        });
                    }

                });
            });

            $('#reef-header').hide();
            $('#reef-footer').hide();
            $('#indipop-header').hide();
            $('#indipop-footer').hide();

            Backbone.history.on('route', function () {

                layout.on('afterShowContent', function () {

                   var currentTouchpoint = environment.getConfig('currentTouchpoint');
                    // Constructing Url to send to netsuite
                    var brokerId = getBrokerId() || sessionStorage.getItem('broker_id');
                    if (brokerId) {
                        sessionStorage.setItem('broker_id', brokerId);
                    }
                    var fragment = Backbone.history.fragment;
                    var uniqueIdentifier = getUniqueIdentifier(); // implement or get from session/data

                    if (brokerId && uniqueIdentifier) {
                        // Construct the URL ourselves
                        var sourceUrl = baseUrl + '/broker/' + brokerId + '/' + uniqueIdentifier;

                        // Save in sessionStorage
                        sessionStorage.setItem('sourceUrl', sourceUrl);
                    } 
                    applyBrokerTheme(brokerId);

                    if (brokerId) {
                        $('.login-register-cancel-anchor')
                            .attr('href', '/broker/' + brokerId);
                    }

                    if (sessionStorage.getItem('broker_id')) {
                        $('#custom-agent-field-section').css('display', 'block');
                        var config = BROKER_CONFIG[brokerId];
                        var finalColor = (brokerId === "313828") ? "pink" : (config ? config.color : "blue");
                        getHeaderTabDetail(currentTouchpoint, fragment, finalColor);
                    } else {
                        $('#custom-agent-field-section').css('display', 'none');
                        $('html').removeAttr('data-theme');
                        getHeaderTabDetail(currentTouchpoint, fragment, "blue");
                    }

                });

            });

            var PageType = container.getComponent('PageType');

            PageType.registerPageType({
                name: 'Broker Store Standard Page',
                routes: ['broker/:id/:uniqueidentifier'],
                view: UniqueLandingPagesRouterWrapperView,
                options: { layout: layout },
                defaultTemplate: {
                    name: 'brokerstore_standard_plans_page_view.tpl',
                    displayName: 'broker store'
                }
            });

        }
    };

    // Fetch uniqueidentifier from View 
    function getUniqueIdentifier() {
        // Try to get it from sessionStorage
        var uniqueId = sessionStorage.getItem('unique_identifier');
        // If not set yet, default to 'primary'
        if (!uniqueId || uniqueId === 'undefined' || uniqueId === 'null') {
            uniqueId = '';
            sessionStorage.setItem('unique_identifier', uniqueId);
        }

        return uniqueId;
    }

    function getBrokerId() {
        var fragment = Backbone.history.fragment || '';
        var match = fragment.match(/broker\/(\d+)/);
        return match ? match[1] : null;
    }

    function applyBrokerTheme(brokerId) {
        var fragment = Backbone.history.fragment || '';

        if (!brokerId) {
            brokerId = sessionStorage.getItem('broker_id');
        }

        var config = BROKER_CONFIG[brokerId];

        $('#reef-header, #reef-footer, #indipop-header, #indipop-footer').hide();

        if (!fragment.includes('tertiary')) {
            $('#native-header').show();
            $('#individual-member-footer').show();

            if (brokerId === "313828") {
                $('html').attr('data-theme', 'reefBroker');
                $('#native-header #redh-logo').hide();
                $(config.headerlogo).show();
                $('#individual-member-footer #redh-contact').hide();
                $(config.contact).css("display", "inline-block");
            }
            else if (brokerId === "311010") {
                $('html').attr('data-theme', config.name);
            }
            else {
                $('html').removeAttr('data-theme');
            }
            return;
        }

        if (config) {
            $('html').attr('data-theme', brokerId === "313828" ? 'reefBroker' : config.name);
            $('#native-header').hide();
            $('#individual-member-footer').hide();
            $(config.header).show();
            $(config.footer).show();
        } else {
            $('#native-header').show();
            $('#individual-member-footer').show();
        }
    }

    function headerStyling(number, type, color) {
        $('#' + number + '-custom').addClass(color + '-circle-fill');
        $("#" + type + "-custom").addClass(color + '-bottom-border');
        $('#' + type + '-text-custom').addClass(color + '-color');
    }

    function getHeaderTabDetail(currentTouchpoint, currentFragment, color) {
        $('.pink-circle-fill, .blue-circle-fill').removeClass('pink-circle-fill blue-circle-fill');
        if (currentTouchpoint == 'home' || currentTouchpoint == 'login') {
            headerStyling("one", "member", color)
        } else if (currentTouchpoint == 'checkout' && currentFragment == 'review') {
            headerStyling('three', 'review', color)

            //Reverse the changes of payment page
            $('#two-custom').removeClass(color + '-circle-fill');
            $("#payment-custom").removeClass(color + '-bottom-border')
            $('#payment-text-custom').removeClass(color + '-color');
        } else if (currentTouchpoint == 'checkout' && currentFragment.includes('opc')) {

            headerStyling('two', 'payment', color)

            //Reverse the changes of review if coming back to payment from review
            $('#two-custom').removeClass('no-circle-fill');
            $("#payment-custom").removeClass('no-bottom-border')
            $('#payment-text-custom').removeClass('no-color');

            $('#three-custom').removeClass(color + '-circle-fill');
            $('#review-custom').removeClass(color + '-bottom-border');
            $('#review-text-custom').removeClass(color + '-color')

        }
    }
});
