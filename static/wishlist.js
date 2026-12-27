(function() {
    var W = 'https://wishlist.gerdjan.nl';
    var K = '__WISHLIST_AUTOLOGIN_KEY__';  // wordt bij containerstart ingevuld uit WISHLIST_AUTOLOGIN_KEY
    var RW = 'http://192.168.68.120:8088/sync';  // kobo-readwise: nu syncen
    function go() {
        var el = document.querySelector('a[href*="/me"]') || document.querySelector('.navbar-right .dropdown-toggle');
        if (!el) {
            var links = document.querySelectorAll('.navbar-right a, nav a');
            for (var i = 0; i < links.length; i++) {
                if (links[i].textContent.indexOf('gjagils') > -1 || links[i].textContent.indexOf('Afmelden') > -1) {
                    el = links[i];
                    break;
                }
            }
        }
        if (!el) return;

        var u = 'gjagils';
        var userLink = document.querySelector('a[href*="/me"]');
        if (userLink) u = userLink.textContent.trim();
        var allLinks = document.querySelectorAll('.navbar-right a, .navbar a');
        for (var i = 0; i < allLinks.length; i++) {
            var href = allLinks[i].getAttribute('href') || '';
            if (href.indexOf('/me') > -1) {
                u = allLinks[i].textContent.trim();
                break;
            }
        }

        var url = W + '/autologin?user=' + encodeURIComponent(u) + '&key=' + encodeURIComponent(K);

        melding(url);

        var nav = el.closest('ul') || el.parentElement.parentElement;
        if (nav) {
            var li = document.createElement('li');
            li.innerHTML = '<a href="' + url + '" title="Boek aanvragen of zoeken in het magazijn">' +
                '<span class="glyphicon glyphicon-heart"></span> Wishlist &amp; magazijn</a>';
            nav.insertBefore(li, nav.firstChild);

            // Readwise sync (kobo-readwise op de NAS): alleen voor gjagils, alleen thuis bereikbaar
            if (u === 'gjagils') {
                var rw = document.createElement('li');
                rw.innerHTML = '<a href="' + RW + '" title="Leesstatus nu naar Readwise sturen">' +
                    '<span class="glyphicon glyphicon-refresh"></span> Readwise sync</a>';
                nav.insertBefore(rw, li.nextSibling);
            }
        }
    }
    // Melding over het magazijn: niet alles staat in de bibliotheek, de rest is aan te vragen via Wishlist.
    function melding(url) {
        var main = document.querySelector('.container-fluid .col-sm-10') || document.querySelector('.container-fluid');
        if (!main) return;
        var link = '<a href="' + url + '" class="alert-link">';
        var zoekt = /\/(search|advsearch)/.test(location.pathname);
        var weg = false;
        try { weg = localStorage.getItem('magazijnMeldingWeg') === '1'; } catch (e) {}

        var box = document.createElement('div');
        box.className = 'alert alert-info';
        box.style.cssText = 'margin:10px 0 15px;text-align:left;';
        if (zoekt) {
            box.innerHTML = '<span class="glyphicon glyphicon-search"></span> Niet gevonden wat je zocht? ' +
                'Veel boeken liggen in het magazijn. ' + link + 'Zoek en vraag aan via Wishlist</a>, ' +
                'dan komt het boek hier in de bibliotheek te staan.';
        } else if (!weg) {
            box.innerHTML = '<button type="button" class="close" aria-label="Sluiten" style="margin-left:10px">&times;</button>' +
                '<span class="glyphicon glyphicon-info-sign"></span> Niet alles staat hier. ' +
                'In het magazijn liggen nog duizenden boeken: ' + link + 'zoek en vraag aan via Wishlist</a>.';
            box.querySelector('.close').addEventListener('click', function() {
                box.parentNode.removeChild(box);
                try { localStorage.setItem('magazijnMeldingWeg', '1'); } catch (e) {}
            });
        } else {
            return;
        }
        main.insertBefore(box, main.firstChild);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else setTimeout(go, 300);
})();
