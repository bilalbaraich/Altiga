/* =====================================================
   ALTIGA MOBILE IMPROVEMENTS — v4
   FIXES:
   - Overlay z-index below drawer so nav links work
   - More tab reliably opens drawer
   - Accordion dropdowns work properly
   - No blur on page content behind overlay
   ===================================================== */
(function() {
    'use strict';

    var page = (window.location.pathname.split('/').pop() || 'index.html').replace(/\?.*$/, '');
    if (!page) page = 'index.html';

    var drawerOpen = false;
    var navMenu, mobileToggle, overlay;

    /* ================================================
       OPEN / CLOSE
       ================================================ */
    function openDrawer() {
        if (!navMenu) return;
        drawerOpen = true;
        navMenu.classList.add('active');
        if (overlay) overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
        var ic = mobileToggle && mobileToggle.querySelector('i');
        if (ic) ic.className = 'fas fa-times';
    }

    function closeDrawer() {
        if (!navMenu) return;
        drawerOpen = false;
        navMenu.classList.remove('active');
        if (overlay) overlay.classList.remove('open');
        document.body.style.overflow = '';
        var ic = mobileToggle && mobileToggle.querySelector('i');
        if (ic) ic.className = 'fas fa-bars';
    }

    window.openMobileDrawer  = openDrawer;
    window.closeMobileDrawer = closeDrawer;

    /* ================================================
       BUILD MOBILE UI
       ================================================ */
    function buildMobileUI() {
        navMenu      = document.getElementById('navMenu');
        mobileToggle = document.getElementById('mobileToggle');
        if (!navMenu || !mobileToggle) return;

        /* Guard against double-inject */
        if (navMenu.querySelector('.nav-drawer-top')) return;

        /* Overlay — inserted BEFORE nav in DOM so nav stays on top */
        overlay = document.createElement('div');
        overlay.className = 'mobile-nav-overlay';
        overlay.id = 'mobileNavOverlay';
        document.body.appendChild(overlay);

        /* Drawer header */
        var drawerTop = document.createElement('div');
        drawerTop.className = 'nav-drawer-top';
        drawerTop.innerHTML =
            '<div class="nav-drawer-brand-info">' +
              '<img src="images/Logo/altiga.png" alt="Altiga" onerror="this.style.display=\'none\'">' +
              '<span>Altiga Agri</span>' +
            '</div>' +
            '<button type="button" class="nav-drawer-close-btn" id="navDrawerCloseBtn">' +
              '<i class="fas fa-times"></i>' +
            '</button>';
        navMenu.insertBefore(drawerTop, navMenu.firstChild);

        /* Drawer footer */
        var drawerFoot = document.createElement('div');
        drawerFoot.className = 'nav-drawer-footer';
        drawerFoot.innerHTML = '<i class="fas fa-leaf"></i> Pakistan\'s Premier Crop Protection';
        navMenu.appendChild(drawerFoot);

        /* Bottom tab bar */
        var tabBar = document.createElement('nav');
        tabBar.className = 'mobile-tab-bar';
        tabBar.id = 'mobileTabBar';
        var tabs = [
            { href:'index.html',    icon:'fa-home',           label:'Home',    match:['index.html',''] },
            { href:'products.html', icon:'fa-flask',          label:'Products',match:['products.html','product-detail.html'] },
            { href:'crops.html',    icon:'fa-seedling',       label:'Crops',   match:['crops.html'] },
            { href:'dealers.html',  icon:'fa-map-marker-alt', label:'Dealers', match:['dealers.html'] },
            { href:'#',             icon:'fa-bars',           label:'More',    match:['about.html','contact.html'], isMore:true }
        ];
        var tabHTML = '';
        tabs.forEach(function(t) {
            var active = t.match.indexOf(page) !== -1 ? ' tab-active' : '';
            if (t.isMore) {
                tabHTML += '<button type="button" id="tabBarMore" class="' + active + '">' +
                           '<i class="fas ' + t.icon + '"></i><span>' + t.label + '</span></button>';
            } else {
                tabHTML += '<a href="' + t.href + '" class="' + active + '">' +
                           '<i class="fas ' + t.icon + '"></i><span>' + t.label + '</span></a>';
            }
        });
        tabBar.innerHTML = tabHTML;
        document.body.appendChild(tabBar);

        /* ============ Event listeners ============ */

        /* Hamburger */
        mobileToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            drawerOpen ? closeDrawer() : openDrawer();
        });

        /* Overlay — clicking it closes drawer */
        overlay.addEventListener('click', function(e) {
            e.stopPropagation();
            closeDrawer();
        });
        overlay.addEventListener('touchstart', function(e) {
            e.preventDefault();
            closeDrawer();
        }, { passive: false });

        /* Close button inside drawer */
        setTimeout(function() {
            var closeBtn = document.getElementById('navDrawerCloseBtn');
            if (closeBtn) {
                closeBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    closeDrawer();
                });
            }
        }, 0);

        /* "More" bottom tab opens drawer */
        var moreBtn = document.getElementById('tabBarMore');
        if (moreBtn) {
            moreBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                openDrawer();
            });
            moreBtn.addEventListener('touchstart', function(e) {
                e.preventDefault();
                e.stopPropagation();
                openDrawer();
            }, { passive: false });
        }

        /* ESC key */
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeDrawer();
        });

        /* Swipe right on drawer to close */
        var swX = 0;
        navMenu.addEventListener('touchstart', function(e) {
            swX = e.touches[0].clientX;
        }, { passive: true });
        navMenu.addEventListener('touchend', function(e) {
            if (e.changedTouches[0].clientX - swX > 70) closeDrawer();
        }, { passive: true });

        /* Products dropdown accordion on mobile */
        navMenu.querySelectorAll('.dropdown').forEach(function(dd) {
            var lnk = dd.querySelector(':scope > a');
            if (!lnk) return;
            lnk.addEventListener('click', function(e) {
                if (window.innerWidth > 768) return;
                e.preventDefault();
                e.stopPropagation();
                /* close other open dropdowns */
                navMenu.querySelectorAll('.dropdown.open').forEach(function(other) {
                    if (other !== dd) other.classList.remove('open');
                });
                dd.classList.toggle('open');
            });
        });

        /* Dropdown sub-links: close drawer on navigation */
        navMenu.querySelectorAll('.dropdown-menu a').forEach(function(a) {
            a.addEventListener('click', function() {
                closeDrawer();
            });
        });

        /* Regular nav links: close drawer on navigation */
        navMenu.querySelectorAll('li:not(.dropdown) > a').forEach(function(a) {
            a.addEventListener('click', function() {
                closeDrawer();
            });
        });
    }

    /* ================================================
       PATCH main.js Navigation module
       ================================================ */
    function patchMainNav() {
        if (window.Navigation) {
            window.Navigation.toggleMobileMenu = function() {};
            window.Navigation.closeMobileMenu  = closeDrawer;
        }
    }

    /* ================================================
       CROP SLIDER SWIPE (home page)
       ================================================ */
    function initSliderGesture() {
        var track   = document.getElementById('cropSliderTrack');
        var wrapper = document.querySelector('.crop-slider-wrapper');
        if (!track || !wrapper) return;

        var hint = document.createElement('p');
        hint.className = 'swipe-hint-text';
        hint.innerHTML = '<i class="fas fa-hand-point-left" style="color:#d4a574"></i>&nbsp;Swipe to browse&nbsp;<i class="fas fa-hand-point-right" style="color:#d4a574"></i>';
        var ctrl = document.querySelector('.slider-controls');
        if (ctrl) ctrl.after(hint);

        var drag = false, startX = 0, startTx = 0;
        function getTx() {
            var m = new DOMMatrix(getComputedStyle(track).transform);
            return m.m41;
        }
        function snap(dx) {
            var cards = track.querySelectorAll('.crop-card-slide');
            if (!cards.length) return;
            var vc = window.innerWidth <= 600 ? 1 : window.innerWidth <= 900 ? 2 : 4;
            var cw = cards[0].getBoundingClientRect().width + 20;
            var pages = Math.ceil(cards.length / vc);
            var cur = Math.round(-startTx / (vc * cw));
            if (dx < -40) cur = Math.min(cur + 1, pages - 1);
            else if (dx > 40) cur = Math.max(cur - 1, 0);
            track.style.transition = '';
            track.style.transform = 'translateX(-' + (cur * vc * cw) + 'px)';
            document.querySelectorAll('.slider-dot').forEach(function(d, i) {
                d.classList.toggle('active', i === cur);
            });
        }
        track.addEventListener('touchstart', function(e) {
            drag = true; startX = e.touches[0].clientX; startTx = getTx();
            track.style.transition = 'none';
        }, { passive: true });
        track.addEventListener('touchmove', function(e) {
            if (!drag) return;
            track.style.transform = 'translateX(' + (startTx + e.touches[0].clientX - startX) + 'px)';
        }, { passive: true });
        track.addEventListener('touchend', function(e) {
            if (!drag) return;
            drag = false;
            snap(e.changedTouches[0].clientX - startX);
        }, { passive: true });
    }

    /* ================================================
       DEALER PAGE TABS
       ================================================ */
    function initDealerTabs() {
        var sidebar = document.querySelector('.dealer-sidebar');
        var mapCont = document.querySelector('.dealer-map-container');
        if (!sidebar || !mapCont) return;
        if (document.querySelector('.dealer-view-tabs')) return;

        var tabsDiv = document.createElement('div');
        tabsDiv.className = 'dealer-view-tabs';
        tabsDiv.innerHTML =
            '<button class="dealer-view-tab active" data-t="list"><i class="fas fa-list"></i> Dealer List</button>' +
            '<button class="dealer-view-tab" data-t="map"><i class="fas fa-map"></i> Map View</button>';
        var cont = document.querySelector('.dealer-locator-container');
        if (cont) cont.before(tabsDiv);

        var listBtn = tabsDiv.querySelector('[data-t="list"]');
        var mapBtn  = tabsDiv.querySelector('[data-t="map"]');

        function showList() {
            listBtn.classList.add('active'); mapBtn.classList.remove('active');
            sidebar.removeAttribute('data-hidden');
            mapCont.setAttribute('data-hidden', 'true');
        }
        function showMap() {
            mapBtn.classList.add('active'); listBtn.classList.remove('active');
            mapCont.removeAttribute('data-hidden');
            sidebar.setAttribute('data-hidden', 'true');
            setTimeout(function() { if (window.dealerMap) window.dealerMap.invalidateSize(); }, 150);
        }
        listBtn.addEventListener('click', showList);
        mapBtn.addEventListener('click', showMap);
        if (window.innerWidth <= 768) showList();
        window.switchToMapTab = showMap;
    }

    /* ================================================
       INIT
       ================================================ */
    document.addEventListener('DOMContentLoaded', function() {
        buildMobileUI();
        initSliderGesture();
        initDealerTabs();
        setTimeout(patchMainNav, 100);
    });

})();
