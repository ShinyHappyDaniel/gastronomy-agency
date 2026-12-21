#!/usr/bin/env python3
"""Bygger Gastronomy Agencys sajt till site/. Kör: python3 bygg.py

All text, alla kockar och all låtsasdata ligger i den här filen.
Stil och beteende ligger i src/site.css och src/site.js.
"""
import json, shutil
from html import escape as e
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "site"
SITE_URL = "https://gastronomyagency.se"   # byt när domänen är klar
INDEXERA = False                            # True när riktiga texter och bilder finns
V = "26-12-21i"                              # bumpa när css eller js ändras

PATHS = {
    "home": {"sv": "", "en": "en/"},
    "chefs": {"sv": "kockar/", "en": "en/chefs/"},
    "about": {"sv": "om-oss/", "en": "en/about/"},
    "contact": {"sv": "kontakt/", "en": "en/contact/"},
    "shortlist": {"sv": "shortlist/", "en": "en/shortlist/"},
    "news": {"sv": "nyheter/", "en": "en/news/"},
}

SPECS = {
    "specialty": {"sv": "Specialitet", "en": "Specialty"},
    "sushi": {"sv": "Sushi", "en": "Sushi"},
    "bbq": {"sv": "BBQ", "en": "BBQ"},
    "peruvian": {"sv": "Peruanskt", "en": "Peruvian"},
    "molecular": {"sv": "Molekylärt", "en": "Molecular"},
}

def _chefs():
    out, n = [], 0
    for cat, spec, img in (
        [("hero", "specialty", f"portrait-hero-0{i}.jpg") for i in range(1, 5)]
        + [("hero", "specialty", None)] * 2
        + [("spec", s, f"portrait-specialist-0{i}.jpg") for i, s in enumerate(["sushi", "bbq", "peruvian", "molecular"], 1)]
        + [("spec", s, None) for s in ["sushi", "bbq", "peruvian", "molecular"]]
    ):
        n += 1
        nr = f"{n:02d}"
        out.append({
            "slug": f"name-surname-{nr}", "nr": nr, "name": "Name Surname", "cat": cat, "speckey": spec,
            "spec": SPECS[spec], "city": "[Ort]",
            "img": f"assets/images/{img}" if img else None,
            "page": {"sv": f"kockar/name-surname-{nr}/", "en": f"en/chefs/name-surname-{nr}/"},
        })
    # Tills riktiga kockar finns länkar alla kort till skissens kock (02), som har alla bilder.
    for c in out:
        c["url"] = out[1]["page"]
    return out

CHEFS = _chefs()

T = {
    "sv": {
        "nav_chefs": "Kockar", "nav_about": "Om oss", "nav_contact": "Kontakt", "menu": "Meny", "close": "Stäng",
        "news": "Nyheter", "login": "Logga in",
        "kicker": "Kockagentur / Stockholm / Sverige",
        "home_title": "Gastronomy Agency. Agentur för Sveriges mest meriterade kockar",
        "home_desc": "Gastronomy Agency förmedlar handplockade kockar som ambassadörer för varumärken, produkter och event. Oberoende agentur i Stockholm.",
        "home_ingress": "Vi representerar Sveriges mest meriterade kockar. Handplockade av oss, till ditt varumärke, ditt event och ditt kök.",
        "hero": "Profilkockar", "spec": "Specialister", "all": "Alla", "more": "Visa fler",
        "block_h": "Mer än en agentur",
        "block_lead": "Vi förmedlar inte bara kocken. Vi bygger idén, filmen, bilderna och kampanjen runt samarbetet.",
        "block_body": "Gastronomy Agency är oberoende av leverantörer och kan arbeta med vilket varumärke som helst. Koncept och produktion gör vi tillsammans med Shiny Happy People.",
        "read_more": "Läs mer",
        "dark_h": "Det här gör vi", "dark_label": "För företag",
        "offers": [
            ("Ambassadörskap", "Kocken blir ansikte för ditt varumärke under 6 till 24 månader. Reklam, sociala medier, butik och PR."),
            ("Event och gästspel", "Kundmiddag, mässa, kickoff, lansering, matlagningsshow eller föreläsning."),
            ("Produktsamarbete", "Kocken står bakom en produkt eller ett sortiment: recept, utveckling och signatur på förpackningen."),
        ],
        "nl_h": "Nyhetsbrev", "nl_lead": "Nya kockar, samarbeten och nyheter från branschen. Några gånger om året.",
        "email": "E-post", "subscribe": "Prenumerera",
        "image": "Bild", "portrait": "Porträtt av",
        "crumb_hero": "Kockar / Profilkockar", "crumb_spec": "Kockar / Specialister",
        "chef_ingress": "[Ingress om kocken. Två till tre meningar om kök, bakgrund och vad som gör kocken unik.]",
        "f_spec": "Specialitet", "f_based": "Bas", "f_lang": "Språk", "f_lang_v": "[Språk]",
        "contact_agency": "Kontakta agenturen", "add": "Lägg till i shortlist", "remove": "Ta bort ur shortlist",
        "avail": "Tillgänglig för", "avail_list": ["Ambassadörskap", "Event och middagar", "Produktutveckling", "Innehåll och kampanjer"],
        "about_chef": "Om", "bio_lead": "[Första stycket om kocken: var hen kommer ifrån och vad hen är känd för.]",
        "bio": ["[Meriter som sakliga rader: tävlingar, restauranger, utmärkelser.]", "[Tidigare samarbeten med varumärken och event.]"],
        "book": "Boka", "book_lead": "Berätta vad du planerar, så återkommer vi med tillgänglighet och förslag.",
        "chef_desc": "{name}, {spec}. Representeras av Gastronomy Agency för ambassadörskap, event, produktsamarbeten och innehåll.",
        "chefs_title": "Kockar", "chefs_desc": "Alla kockar som representeras av Gastronomy Agency: profilkockar och specialister, handplockade av agenturen.",
        "chefs_ingress": "Kockarna här är handplockade av oss. Lägg dina favoriter i en shortlist och skicka en förfrågan.",
        "about_title": "Om oss", "about_desc": "Gastronomy Agency är en oberoende agentur för Sveriges mest meriterade kockar. Agentur och konceptbyrå under samma tak.",
        "about_ingress": "En agentur för Sveriges mest meriterade kockar. Till varumärken, event och privata kök.",
        "about_blocks": [
            ("Oberoende", "Vi ägs inte av leverantörer. Därför kan våra kockar arbeta med vilket varumärke som helst.", "Kockarna på sajten är handplockade av oss. Hellre få och starka än många."),
            ("Hela kedjan", "Vi förmedlar inte bara kocken. Vi bygger idén, filmen, bilderna och kampanjen runt samarbetet.", "Koncept och produktion görs av reklambyrån Shiny Happy People i Stockholm."),
            ("För kockar", "Vi hittar och förhandlar uppdragen och sköter avtal, fakturering och planering.", "Vi bygger kockens eget varumärke med porträtt, film, presentation och press. Kocken säger alltid ja eller nej till varje uppdrag."),
        ],
        "rep": "Bli representerad",
        "faq_h": "Vanliga frågor",
        "faq": [
            ("Vad är Gastronomy Agency?", "Gastronomy Agency är en agentur i Stockholm som förmedlar meriterade kockar som ambassadörer för varumärken, produkter och event."),
            ("Vad kan jag boka en kock till?", "Ambassadörskap, produktsamarbeten, företagsevent och gästspel, innehåll som recept, film och foto, samt privata middagar."),
            ("Hur gör jag en förfrågan?", "Lägg de kockar du är intresserad av i en shortlist och skicka en bokningsförfrågan. Vi stämmer av tillgänglighet med kockarna och återkommer med ett förslag."),
            ("Är förfrågan bindande?", "Nej. En förfrågan är inte bindande, och kocken säger alltid ja eller nej till varje uppdrag."),
            ("Vilka står bakom agenturen?", "Gastronomy Agency drivs tillsammans med reklambyrån Shiny Happy People, som gör koncept, film och foto runt samarbetena."),
        ],
        "contact_title": "Kontakt", "contact_desc": "Kontakta Gastronomy Agency eller skicka en bokningsförfrågan för en eller flera kockar.",
        "contact_ingress": "Berätta vad du planerar. Vi stämmer av med kockarna och återkommer med ett förslag.",
        "req_h": "Boknings&shy;förfrågan", "req_note": "En förfrågan är inte bindande. Kocken säger alltid ja eller nej till varje uppdrag.",
        "type": "Typ av uppdrag", "types": ["Ambassadörskap", "Event eller middag", "Produktsamarbete", "Innehåll och kampanj", "Privat middag"],
        "name": "Namn", "company": "Företag", "phone": "Telefon", "when": "Datum eller period", "city": "Ort", "msg": "Berätta mer",
        "news_check": "Jag vill ha nyhetsbrevet med nyheter från agenturen", "send": "Skicka förfrågan",
        "details_h": "Kontaktuppgifter",
        "sl_title": "Shortlist", "sl_desc": "Din shortlist med kockar från Gastronomy Agency. Skicka den som bokningsförfrågan eller exportera som PDF.",
        "sl_ingress": "Ditt urval av kockar. Skicka det till oss som en bokningsförfrågan, eller exportera det som PDF och dela med ditt team.",
        "sl_h": "Valda kockar", "sl_count": "kockar", "sl_empty": "Din shortlist är tom. Lägg till kockar från deras sidor.", "sl_browse": "Se kockarna",
        "sl_send": "Skicka bokningsförfrågan", "sl_pdf": "Exportera shortlist som PDF", "sl_print": "Shortlist från Gastronomy Agency",
        "news_title": "Nyheter", "news_desc": "Nyheter från Gastronomy Agency och från branschen.", "news_ingress": "Nytt från agenturen, kockarna och branschen.",
    },
    "en": {
        "nav_chefs": "Chefs", "nav_about": "About", "nav_contact": "Contact", "menu": "Menu", "close": "Close",
        "news": "News", "login": "Log in",
        "kicker": "Chef agency / Stockholm / Sweden",
        "home_title": "Gastronomy Agency. The agency for Sweden's most accomplished chefs",
        "home_desc": "Gastronomy Agency represents hand-picked chefs as ambassadors for brands, products and events. An independent agency in Stockholm.",
        "home_ingress": "We represent Sweden's most accomplished chefs. Hand-picked by us, for your brand, your event and your kitchen.",
        "hero": "Hero chefs", "spec": "Specialist chefs", "all": "All", "more": "Show more",
        "block_h": "More than an agency",
        "block_lead": "We do more than place the chef. We build the idea, the film, the images and the campaign around the collaboration.",
        "block_body": "Gastronomy Agency is independent of suppliers and can work with any brand. Concept and production are done together with Shiny Happy People.",
        "read_more": "Read more",
        "dark_h": "What we do", "dark_label": "For companies",
        "offers": [
            ("Brand ambassadorship", "The chef becomes the face of your brand for 6 to 24 months. Advertising, social media, retail and PR."),
            ("Events and guest appearances", "Client dinner, trade fair, kickoff, launch, cooking show or talk."),
            ("Product collaboration", "The chef stands behind a product or a range: recipes, development and a signature on the pack."),
        ],
        "nl_h": "Newsletter", "nl_lead": "New chefs, collaborations and news from the industry. A few times a year.",
        "email": "Email", "subscribe": "Subscribe",
        "image": "Image", "portrait": "Portrait of",
        "crumb_hero": "Chefs / Hero chefs", "crumb_spec": "Chefs / Specialist chefs",
        "chef_ingress": "[Introduction to the chef. Two or three sentences on cuisine, background and what makes the chef unique.]",
        "f_spec": "Specialty", "f_based": "Based in", "f_lang": "Languages", "f_lang_v": "[Languages]",
        "contact_agency": "Contact Agency", "add": "Add to shortlist", "remove": "Remove from shortlist",
        "avail": "Available for", "avail_list": ["Brand ambassadorship", "Events and dinners", "Product development", "Content and campaigns"],
        "about_chef": "About", "bio_lead": "[First paragraph about the chef: where they come from and what they are known for.]",
        "bio": ["[Credentials as plain lines: competitions, restaurants, awards.]", "[Previous collaborations with brands and events.]"],
        "book": "Book", "book_lead": "Tell us what you are planning and we will come back with availability and a proposal.",
        "chef_desc": "{name}, {spec}. Represented by Gastronomy Agency for brand ambassadorship, events, product collaborations and content.",
        "chefs_title": "Chefs", "chefs_desc": "All chefs represented by Gastronomy Agency: hero chefs and specialists, hand-picked by the agency.",
        "chefs_ingress": "The chefs here are hand-picked by us. Add your favourites to a shortlist and send a request.",
        "about_title": "About", "about_desc": "Gastronomy Agency is an independent agency for Sweden's most accomplished chefs. Agency and concept studio under one roof.",
        "about_ingress": "An agency for Sweden's most accomplished chefs. For brands, events and private kitchens.",
        "about_blocks": [
            ("Independent", "We are not owned by suppliers. That is why our chefs can work with any brand.", "The chefs on this site are hand-picked by us. Few and strong rather than many."),
            ("The whole chain", "We do more than place the chef. We build the idea, the film, the images and the campaign around the collaboration.", "Concept and production are done by the advertising agency Shiny Happy People in Stockholm."),
            ("For chefs", "We find and negotiate the assignments and handle contracts, invoicing and planning.", "We build the chef's own brand with portraits, film, presentation and press. The chef always says yes or no to every assignment."),
        ],
        "rep": "Get represented",
        "faq_h": "Frequently asked",
        "faq": [
            ("What is Gastronomy Agency?", "Gastronomy Agency is an agency in Stockholm that represents accomplished chefs as ambassadors for brands, products and events."),
            ("What can I book a chef for?", "Brand ambassadorship, product collaborations, corporate events and guest appearances, content such as recipes, film and photography, and private dinners."),
            ("How do I make a request?", "Add the chefs you are interested in to a shortlist and send a booking request. We check availability with the chefs and come back with a proposal."),
            ("Is a request binding?", "No. A request is not binding, and the chef always says yes or no to every assignment."),
            ("Who is behind the agency?", "Gastronomy Agency is run together with the advertising agency Shiny Happy People, which produces concept, film and photography around the collaborations."),
        ],
        "contact_title": "Contact", "contact_desc": "Contact Gastronomy Agency or send a booking request for one or several chefs.",
        "contact_ingress": "Tell us what you are planning. We check with the chefs and come back with a proposal.",
        "req_h": "Booking request", "req_note": "A request is not binding. The chef always says yes or no to every assignment.",
        "type": "Type of assignment", "types": ["Brand ambassadorship", "Event or dinner", "Product collaboration", "Content and campaign", "Private dinner"],
        "name": "Name", "company": "Company", "phone": "Phone", "when": "Date or period", "city": "City", "msg": "Tell us more",
        "news_check": "Send me the newsletter with news from the agency", "send": "Send request",
        "details_h": "Contact details",
        "sl_title": "Shortlist", "sl_desc": "Your shortlist of chefs from Gastronomy Agency. Send it as a booking request or export it as a PDF.",
        "sl_ingress": "Your selection of chefs. Send it to us as a booking request, or export it as a PDF and share it with your team.",
        "sl_h": "Selected chefs", "sl_count": "chefs", "sl_empty": "Your shortlist is empty. Add chefs from their pages.", "sl_browse": "See the chefs",
        "sl_send": "Send booking request", "sl_pdf": "Export shortlist as PDF", "sl_print": "Shortlist from Gastronomy Agency",
        "news_title": "News", "news_desc": "News from Gastronomy Agency and from the industry.", "news_ingress": "News from the agency, the chefs and the industry.",
    },
}

# Texter som skriptet behöver
JS_T = {
    "sv": {"add": T["sv"]["add"], "remove": T["sv"]["remove"], "image": "Bild", "portrait": "Porträtt av",
           "subscribed": "Tack. Du får nästa nyhetsbrev.", "sent": "Tack. Vi har fått din förfrågan och återkommer inom kort.",
           "attached": "Förfrågan gäller:", "noAttached": "Ingen kock är vald. Du kan skicka en allmän förfrågan.", "noNews": "Inga nyheter än.", "error": "Något gick fel. Försök igen om en stund."},
    "en": {"add": T["en"]["add"], "remove": T["en"]["remove"], "image": "Image", "portrait": "Portrait of",
           "subscribed": "Thank you. You will get the next newsletter.", "sent": "Thank you. We have received your request and will be in touch shortly.",
           "attached": "The request concerns:", "noAttached": "No chef is selected. You can send a general request.", "noNews": "No news yet.", "error": "Something went wrong. Please try again in a moment."},
}

# Supabase-projektet atg-v75. Nyckeln är den publika, reglerna i databasen styr åtkomsten.
SUPABASE = {"url": "https://nkfxqteujqatmzwbnxrn.supabase.co", "key": "sb_publishable_BWeioTLKbRV83mLM8oy9-w_uUhJr5zX"}

# Bilder till rutorna under "Mer än en agentur" på startsidan, per plats (0 = Ambassadörskap).
OFFER_IMG = {0: "assets/images/offer-ambassadorskap.jpg", 1: "assets/images/offer-event.jpg", 2: "assets/images/offer-produktsamarbete.jpg"}
OFFER_ALT = {1: {"sv": "Kock lägger upp i små skålar på en stenbänk under service", "en": "Chef plating into small bowls on a stone counter during service"},
             0: {"sv": "Kock med armarna i kors i ett restaurangkök, kollegor arbetar i bakgrunden", "en": "Chef with arms crossed in a restaurant kitchen, colleagues working in the background"},
             2: {"sv": "Händer lägger blommor med pincett på en rätt med havskräfta", "en": "Hands placing flowers with tweezers on a langoustine dish"}}

BLOCK_ALT = {"sv": "Fotograf plåtar en kock som lägger upp en rätt med pincett på en marmorbänk", "en": "Photographer shooting a chef plating a dish with tweezers on a marble counter"}

ORG = {"@type": "Organization", "@id": SITE_URL + "/#org", "name": "Gastronomy Agency", "url": SITE_URL + "/",
       "logo": SITE_URL + "/assets/logos/ga-logo-black.svg", "areaServed": "SE",
       "address": {"@type": "PostalAddress", "addressLocality": "Stockholm", "addressCountry": "SE"},
       "description": T["sv"]["home_desc"]}


def nb(x):
    """Binder de två sista orden när de är korta, så att sista raden aldrig blir ett ensamt ord."""
    if isinstance(x, str):
        a = x.rsplit(" ", 1)
        return "\u00a0".join(a) if len(a) == 2 and len(a[1]) <= 15 and "<" not in a[1] else x
    if isinstance(x, (list, tuple)):
        return type(x)(nb(i) for i in x)
    return x


for _l in T.values():
    for _k in ("home_ingress", "block_lead", "block_body", "nl_lead", "book_lead", "chefs_ingress", "about_ingress", "contact_ingress", "req_note", "sl_ingress", "sl_empty", "news_ingress", "chef_ingress", "bio_lead", "bio"):
        _l[_k] = nb(_l[_k])
    _l["offers"] = [(h, nb(b)) for h, b in _l["offers"]]
    _l["about_blocks"] = [(h, nb(a), nb(b)) for h, a, b in _l["about_blocks"]]
    _l["faq_html"] = [(q, nb(a)) for q, a in _l["faq"]]


def depth_root(path):
    return "../" * path.count("/")


def card(c, lang, root, extra=""):
    t = T[lang]
    pic = (f'<img src="{root}{c["img"]}" alt="{t["portrait"]} {e(c["name"])}" width="1400" height="1771" loading="lazy">'
           if c["img"] else f'<div class="slot label">{t["image"]}</div>')
    return (f'<div data-card data-spec="{c["speckey"]}"><a class="card" href="{root}{c["url"][lang]}">{pic}'
            f'<h3 class="title">{e(c["name"])}</h3><p class="caption">{c["spec"][lang]} · {c["city"]}</p></a>{extra}</div>')


def chef_section(lang, root, cat, sid):
    t = T[lang]
    cs = [c for c in CHEFS if c["cat"] == cat]
    chips = ""
    if cat == "spec":
        keys = ["sushi", "bbq", "peruvian", "molecular"]
        chips = ('<div class="chips sec-in">' + f'<button class="chip label" data-filter="all" aria-pressed="true">{t["all"]}</button>'
                 + "".join(f'<button class="chip label" data-filter="{k}" aria-pressed="false">{SPECS[k][lang]}</button>' for k in keys) + "</div>")
    return (f'<section class="sec" id="{sid}" data-chefs><h2 class="headline">{t[cat]}</h2>{chips}'
            f'<div class="g4 sec-in">{"".join(card(c, lang, root) for c in cs)}</div>'
            f'<button class="btn line more" data-more>{t["more"]}</button></section>')


def newsletter(lang):
    t = T[lang]
    return (f'<section class="sec block no-print"><div class="g2"><div class="text"><h2 class="headline-sm">{t["nl_h"]}</h2><p class="lead">{t["nl_lead"]}</p></div>'
            f'<form class="inline-form" data-form="newsletter" style="align-self:end"><label class="field label">{t["email"]}<input type="email" name="email" autocomplete="email" required></label>'
            f'<button class="btn">{t["subscribe"]}</button></form></div></section>')


def request_form(lang):
    t = T[lang]
    chips = "".join(f'<span><input class="chip-in" type="radio" name="type" id="ty{i}" value="{e(x)}"{" checked" if i == 0 else ""}><label class="chip label" for="ty{i}">{x}</label></span>' for i, x in enumerate(t["types"]))
    f = lambda label, name, typ="text", req="", ac="": f'<label class="field label">{label}<input type="{typ}" name="{name}"{" required" if req else ""}{f" autocomplete={ac}" if ac else ""}></label>'
    return (f'<form class="form" data-form="request"><fieldset style="border:0;padding:0;margin:0;min-width:0"><legend class="label stone" style="padding:0;margin-bottom:12px">{t["type"]}</legend><div class="chips">{chips}</div></fieldset>'
            f'<div class="g2">{f(t["name"], "name", req=1, ac="name")}{f(t["company"], "company", ac="organization")}{f(t["email"], "email", "email", 1, "email")}{f(t["phone"], "phone", "tel", ac="tel")}{f(t["when"], "when")}{f(t["city"], "city")}</div>'
            f'<label class="field label">{t["msg"]}<textarea name="msg" rows="5"></textarea></label>'
            f'<label class="check"><input type="checkbox" name="news">{t["news_check"]}</label>'
            f'<div class="form-end"><p class="caption" data-attached></p><button class="btn">{t["send"]}</button></div></form>')


def layout(lang, path, title, desc, body, alt=None, ld=None, main_class="", app=False):
    """alt: sökväg till samma sida på andra språket. app: inloggade sidor, bara svenska."""
    t = T[lang]
    root = depth_root(path)
    other = "en" if lang == "sv" else "sv"
    p = lambda k: root + PATHS[k][lang]
    full = f"{title} | Gastronomy Agency" if "Gastronomy Agency" not in title else title
    noindex = app or not INDEXERA
    head_alt = ""
    if alt is not None:
        sv, en = (path, alt) if lang == "sv" else (alt, path)
        head_alt = (f'<link rel="alternate" hreflang="sv" href="{SITE_URL}/{sv}">\n<link rel="alternate" hreflang="en" href="{SITE_URL}/{en}">\n'
                    f'<link rel="alternate" hreflang="x-default" href="{SITE_URL}/{sv}">\n')
    lds = "".join(f'<script type="application/ld+json">{json.dumps({"@context": "https://schema.org", **x}, ensure_ascii=False)}</script>\n' for x in (ld or []))
    if app:
        nav = ('<a class="nav-d" href="#forfragningar">Förfrågningar</a><a class="nav-d" href="#uppdrag">Uppdrag</a><a class="nav-d" href="#avtal">Avtal</a>'
               '<a href="#" data-logout>Logga ut</a>') if app != "login" else f'<a href="{root}">Till sajten</a>'
        menu = ""
    else:
        cur = lambda l: ' aria-current="true"' if l == lang else ""
        langs = (f'<span class="lang nav-d"><a href="{root}{alt if lang == "sv" else path}" hreflang="en" lang="en"{cur("en")}>EN</a> / '
                 f'<a href="{root}{path if lang == "sv" else alt}" hreflang="sv" lang="sv"{cur("sv")}>SV</a></span>')
        links = f'<a href="{p("chefs")}">{t["nav_chefs"]}</a><a href="{p("about")}">{t["nav_about"]}</a><a href="{p("contact")}">{t["nav_contact"]}</a>'
        nav = (links.replace("<a ", '<a class="nav-d" ') + langs + f'<a href="{p("shortlist")}" data-sl-count>Shortlist (0)</a>'
               f'<button class="label" data-menu-open aria-haspopup="dialog">{t["menu"]}</button>')
        mlinks = links + f'<a href="{p("news")}">{t["news"]}</a><a href="{p("shortlist")}" data-sl-count>Shortlist (0)</a>'
        menu = (f'<div class="mmenu" role="dialog" aria-modal="true" aria-label="{t["menu"]}"><div class="mmenu-top"><img src="{root}assets/logos/ga-icon-white.svg" alt="" width="59" height="36">'
                f'<button class="label" data-menu-close>{t["close"]}</button></div><nav class="headline">{mlinks}</nav>'
                f'<div class="lang label"><a href="{root}{alt if lang == "sv" else path}"{cur("en")}>English</a><a href="{root}{path if lang == "sv" else alt}"{cur("sv")}>Svenska</a></div></div>')
    home = root + PATHS["home"][lang]
    foot_links = "" if app else f'<div class="ft-links label"><a href="{p("news")}">{t["news"]}</a><a href="{root}logga-in/">{t["login"]}</a></div>'
    return f'''<!doctype html>
<html lang="{lang}" data-root="{root}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(full)}</title>
<meta name="description" content="{e(desc)}">
{'<meta name="robots" content="noindex, nofollow">' if noindex else '<meta name="robots" content="index, follow, max-image-preview:large">'}
<link rel="canonical" href="{SITE_URL}/{path}">
{head_alt}<meta property="og:type" content="website">
<meta property="og:site_name" content="Gastronomy Agency">
<meta property="og:title" content="{e(full)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE_URL}/{path}">
<meta property="og:locale" content="{'sv_SE' if lang == 'sv' else 'en_GB'}">
<link rel="icon" href="{root}assets/logos/ga-favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alumni+Sans:wght@800&family=DM+Mono&family=Instrument+Sans:ital,wght@0,400;1,700&display=swap">
<link rel="stylesheet" href="{root}site.css?v={V}">
{lds}</head>
<body>
<header class="hd"><div class="wrap">
<a class="hd-logo" href="{home}" aria-label="Gastronomy Agency"><img src="{root}assets/logos/ga-icon-ink.svg" alt="Gastronomy Agency" width="59" height="36"></a>
<nav class="nav label" aria-label="{t["menu"]}">{nav}</nav>
</div></header>
{menu}
<main class="wrap {main_class}">
{body}
</main>
<footer class="ft dark" id="kontakt"><div class="wrap">
<img class="ft-logo" src="{root}assets/logos/ga-logo-white.svg" alt="Gastronomy Agency" width="440" height="150">
<div class="g4 label"><div>[Email]</div><div>[Phone]</div><div>[Address]</div><div>© 2026 Gastronomy Agency</div></div>
{foot_links}
</div></footer>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js"></script>
<script src="{root}data.js?v={V}"></script>
<script src="{root}site.js?v={V}"></script>
</body>
</html>
'''


def home_br(text):
    # Startsidans ingress i tre rader på breda skärmar: brytning efter första meningen och efter "varumärke,".
    # Under 1100 px bryter texten själv (.br-d är dold där), annars hamnar enstaka ord på egen rad.
    br = '<br class="br-d">'
    for k in ("varumärke, ", "brand, "):
        if k in text:
            first, rest = text.replace(k, k + br, 1).split(". ", 1)
            return first + ". " + br + rest
    raise ValueError("Hittar inte brytpunkten i ingressen")


def home_wrap(html):
    # Startsidan har ett mörkt helbreddsblock mitt i sidan, så marginalerna ligger på två inre block i stället för på <main>.
    a, b = '<main class="wrap flush">', '</main>'
    assert html.count(a) == 1 and html.count(b) == 1
    return html.replace(a, '<main class="flush"><div class="wrap">').replace(b, '</div></main>')


def write(path, html):
    f = OUT / path / "index.html"
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(html, encoding="utf-8")


def crumbs(items):
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": f"{SITE_URL}/{u}"} for i, (n, u) in enumerate(items)]}


def build():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(HERE / "src" / "assets", OUT / "assets")
    for f in ("site.css", "site.js"):
        shutil.copy(HERE / "src" / f, OUT / f)
    (OUT / "data.js").write_text("window.GA=" + json.dumps({"chefs": CHEFS, "t": JS_T, "sb": SUPABASE}, ensure_ascii=False) + ";", encoding="utf-8")
    (OUT / ".nojekyll").write_text("")
    urls = []

    for lang in ("sv", "en"):
        t = T[lang]
        o = "en" if lang == "sv" else "sv"
        P = {k: v[lang] for k, v in PATHS.items()}
        A = {k: v[o] for k, v in PATHS.items()}

        # Start, i färg och i en svartvit variant (svartvit/) med samma innehåll men svartvita bilder
        for bw in ("", "-sv"):
            path = P["home"] + ("svartvit/" if bw else ""); root = depth_root(path); alt_path = A["home"] + ("svartvit/" if bw else "")
            dark = (f'</div><section class="dark darkblock mid"><div class="wrap"><div class="sec-head"><h2 class="headline">{t["dark_h"]}</h2></div><div class="g3">'
                    + "".join(f'<div>' + (f'<img class="slot{" upper" if i == 1 else ""}" src="{root}{OFFER_IMG[i].replace(".jpg", bw + ".jpg")}" alt="{OFFER_ALT[i][lang]}" loading="lazy">' if i in OFFER_IMG else f'<div class="slot label">{t["image"]}</div>') + f'<h3 class="title">{h}</h3><p>{b}</p></div>' for i, (h, b) in enumerate(t["offers"]))
                    + '</div></div></section><div class="wrap">')
            body = (f'<div class="top"><p class="label">{t["kicker"]}</p><h1 class="display">Gastronomy<br>Agency</h1><p class="ingress">{home_br(t["home_ingress"])}</p></div>'
                    + chef_section(lang, root, "hero", "profiler") + chef_section(lang, root, "spec", "specialister") + dark
                    + f'<section class="sec block"><div class="g2" style="align-items:center"><img class="slot wide" src="{root}assets/images/block-mer-an-agentur{bw or "-v2"}.jpg" alt="{BLOCK_ALT[lang]}" width="1600" height="894" loading="lazy"><div class="text"><h2 class="headline-sm">{t["block_h"]}</h2><p class="lead">{t["block_lead"]}</p><p>{t["block_body"]}</p><p><a class="btn sm" href="{root}{P["about"]}">{t["read_more"]}</a></p></div></div></section>'
                    + newsletter(lang))
            write(path, home_wrap(layout(lang, path, t["home_title"], t["home_desc"], body, alt_path, [ORG, {"@type": "WebSite", "name": "Gastronomy Agency", "url": SITE_URL + "/", "inLanguage": ["sv", "en"], "publisher": {"@id": ORG["@id"]}}], "flush")))
            if not bw: urls.append((path, A["home"]))

        # Kockar
        path = P["chefs"]; root = depth_root(path)
        body = (f'<div class="top"><p class="label stone">{t["nav_chefs"]}</p><h1 class="display">{t["chefs_title"]}</h1><p class="ingress">{t["chefs_ingress"]}</p></div>'
                + chef_section(lang, root, "hero", "profiler") + chef_section(lang, root, "spec", "specialister"))
        ld = [{"@type": "ItemList", "name": t["chefs_title"], "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f'{SITE_URL}/{c["url"][lang]}', "name": c["name"]} for i, c in enumerate(CHEFS)]},
              crumbs([("Gastronomy Agency", P["home"]), (t["chefs_title"], path)])]
        write(path, layout(lang, path, t["chefs_title"], t["chefs_desc"], body, A["chefs"], ld))
        urls.append((path, A["chefs"]))

        # Kockens sida
        for c in CHEFS:
            path = c["page"][lang]; root = depth_root(path)
            spec = c["spec"][lang]
            main = (f'<img src="{root}{c["img"]}" alt="{t["portrait"]} {e(c["name"])}" width="1400" height="1771" style="width:100%;height:auto">' if c["img"] else f'<div class="slot label">{t["image"]}</div>')
            if c["nr"] == "02":
                thumbs = "".join(f'<img src="{root}assets/images/portrait-alt-0{i}.jpg" alt="{t["portrait"]} {e(c["name"])}" width="1400" height="1771" loading="lazy">' for i in (1, 2, 3)) + f'<img src="{root}{c["img"]}" alt="" width="1400" height="1771" loading="lazy">'
            else:
                thumbs = f'<div class="slot label">{t["image"]}</div>' * 4
            contact = f'{root}{P["contact"]}?{"chef" if lang == "en" else "kock"}={c["slug"]}'
            first, last = c["name"].split(" ", 1)
            body = (f'<div class="top"><p class="label stone">{t["crumb_" + c["cat"]]}</p><h1 class="display">{first}<br>{last}</h1><p class="ingress">{t["chef_ingress"]}</p></div>'
                    f'<div class="g84" style="margin-top:var(--space-64)"><div>{main}</div><div class="facts">'
                    f'<div class="rows"><div><span class="label stone">{t["f_spec"]}</span><span class="data">{spec}</span></div><div><span class="label stone">{t["f_based"]}</span><span class="data">{c["city"]}</span></div><div><span class="label stone">{t["f_lang"]}</span><span class="data">{t["f_lang_v"]}</span></div></div>'
                    f'<div class="btn-pair no-print"><a class="btn" href="{contact}">{t["contact_agency"]}</a><button class="btn line" data-sl-toggle="{c["slug"]}" aria-pressed="false">{t["add"]}</button></div>'
                    f'<div class="rows">' + "".join(f'<div>{"<span class=\'label stone\'>" + t["avail"] + "</span>" if i == 0 else ""}<span class="data">{a}</span></div>' for i, a in enumerate(t["avail_list"])) + '</div>'
                    f'<div class="thumbs">{thumbs}</div></div></div>'
                    f'<div style="margin-top:var(--space-64)"><img class="kitchen" src="{root}assets/images/kitchen-lowres.jpg" alt="" width="701" height="394" loading="lazy">'
                    f'<div class="g4 dishes">' + "".join(f'<img src="{root}assets/images/dish-0{i}.jpg" alt="" width="1400" height="1732" loading="lazy">' for i in range(1, 5)) + '</div></div>'
                    f'<section class="sec block"><div class="g2"><h2 class="headline-sm">{t["about_chef"]} {e(c["name"]).replace(" ", "&nbsp;")}</h2><div class="text"><p class="lead">{t["bio_lead"]}</p>' + "".join(f"<p>{b}</p>" for b in t["bio"]) + '</div></div></section>'
                    f'<section class="sec no-print"><h2 class="display-cta">{t["book"]} {e(c["name"]).replace(" ", "&nbsp;")}</h2><div class="cta"><p class="lead">{t["book_lead"]}</p><a class="btn" href="{contact}">{t["contact_agency"]}</a></div></section>')
            person = {"@type": "Person", "name": c["name"], "jobTitle": "Kock" if lang == "sv" else "Chef", "knowsAbout": spec, "url": f"{SITE_URL}/{path}",
                      "affiliation": {"@id": ORG["@id"]}}
            if c["img"]:
                person["image"] = f'{SITE_URL}/{c["img"]}'
            ld = [person, ORG, crumbs([("Gastronomy Agency", P["home"]), (t["chefs_title"], P["chefs"]), (c["name"], path)])]
            write(path, layout(lang, path, f'{c["name"]}, {spec}', t["chef_desc"].format(name=c["name"], spec=spec.lower()), body, c["page"][o], ld))
            urls.append((path, c["page"][o]))

        # Om oss
        path = P["about"]; root = depth_root(path)
        body = (f'<div class="top"><p class="label stone">{t["about_title"]}</p><h1 class="display">{t["about_title"]}</h1><p class="ingress">{t["about_ingress"]}</p></div>'
                + "".join(f'<section class="sec block"><div class="g2"><h2 class="headline-sm">{h}</h2><div class="text"><p class="lead">{l}</p><p>{b}</p>{"<p><a class=\'btn sm\' href=\'" + root + P["contact"] + "\'>" + t["rep"] + "</a></p>" if i == 2 else ""}</div></div></section>' for i, (h, l, b) in enumerate(t["about_blocks"]))
                + f'<section class="sec"><h2 class="headline">{t["faq_h"]}</h2><div class="sec-in news">' + "".join(f'<article><h3 class="title">{q}</h3><p class="lead">{a}</p></article>' for q, a in t["faq_html"]) + '</div></section>')
        ld = [ORG, {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t["faq"]]},
              crumbs([("Gastronomy Agency", P["home"]), (t["about_title"], path)])]
        write(path, layout(lang, path, t["about_title"], t["about_desc"], body, A["about"], ld))
        urls.append((path, A["about"]))

        # Kontakt
        path = P["contact"]
        body = (f'<div class="top"><p class="label stone">{t["contact_title"]}</p><h1 class="display">{t["contact_title"]}</h1><p class="ingress">{t["contact_ingress"]}</p></div>'
                f'<section class="sec block"><div class="g2"><div class="text"><h2 class="headline-sm">{t["req_h"]}</h2><p class="lead">{t["req_note"]}</p>'
                f'<div class="rows" style="margin-top:var(--space-48)"><div><span class="label stone">{t["email"]}</span><span class="data">[Email]</span></div><div><span class="label stone">{t["phone"]}</span><span class="data">[Phone]</span></div><div><span class="label stone">{t["city"]}</span><span class="data">Stockholm</span></div></div></div>'
                f'{request_form(lang)}</div></section>')
        write(path, layout(lang, path, t["contact_title"], t["contact_desc"], body, A["contact"], [ORG, crumbs([("Gastronomy Agency", P["home"]), (t["contact_title"], path)])]))
        urls.append((path, A["contact"]))

        # Shortlist
        path = P["shortlist"]; root = depth_root(path)
        body = (f'<div class="top"><p class="label stone">{t["nav_chefs"]} / Shortlist</p><p class="print-only label">{t["sl_print"]}</p><h1 class="display">Shortlist</h1><p class="ingress no-print">{t["sl_ingress"]}</p></div>'
                f'<section class="sec"><div class="sec-head"><h2 class="headline">{t["sl_h"]}</h2><p class="label stone"><span data-sl-n>0</span> {t["sl_count"]}</p></div>'
                f'<div class="g4 sec-in" id="sl-list"></div><div id="sl-empty" class="text sec-in no-print"><p class="lead">{t["sl_empty"]}</p><p><a class="btn" href="{root}{P["chefs"]}">{t["sl_browse"]}</a></p></div>'
                f'<div class="btn-row no-print" id="sl-actions" style="margin-top:var(--space-48)" hidden><a class="btn" href="#forfragan">{t["sl_send"]}</a><button class="btn line" data-print>{t["sl_pdf"]}</button></div>'
                f'<p class="print-only caption" style="margin-top:32px">Gastronomy Agency · [Email] · [Phone]</p></section>'
                f'<section class="sec block no-print" id="forfragan"><div class="g2"><div class="text"><h2 class="headline-sm">{t["req_h"]}</h2><p class="lead">{t["contact_ingress"]}</p><p>{t["req_note"]}</p></div>{request_form(lang)}</div></section>')
        write(path, layout(lang, path, t["sl_title"], t["sl_desc"], body, A["shortlist"]))

        # Nyheter
        path = P["news"]
        body = (f'<div class="top"><p class="label stone">{t["news_title"]}</p><h1 class="display">{t["news_title"]}</h1><p class="ingress">{t["news_ingress"]}</p></div>'
                f'<section class="sec"><div class="news" id="news-list"></div></section>' + newsletter(lang))
        write(path, layout(lang, path, t["news_title"], t["news_desc"], body, A["news"], [crumbs([("Gastronomy Agency", P["home"]), (t["news_title"], path)])]))
        urls.append((path, A["news"]))

    # Inloggade sidor, bara svenska
    body = ('<div class="top"><p class="label stone">Logga in</p><h1 class="display-cta">Logga in</h1><p class="ingress">För kockar och agenturen. Skriv din mejladress, så skickar vi en länk som loggar in\u00a0dig.</p></div>'
            '<section class="sec block"><div class="g2"><div class="text"><h2 class="headline-sm">Länk via mejl</h2><p class="lead">Inget lösenord behövs. Länken gäller en gång och bara en kort stund.</p><p class="label stone" style="margin-top:48px">Demoläge utan inloggning</p><p class="acts" style="margin-top:16px"><a class="btn line sm" href="../admin/">Visa admin</a> <a class="btn line sm" href="../min-zon/">Visa kockens zon</a></p></div>'
            '<div id="login"><form class="form" hidden><label class="field label">E-post<input type="email" name="email" autocomplete="email" required></label>'
            '<div class="form-end"><p class="caption" data-msg>Bara adresser som agenturen har lagt upp får åtkomst.</p><button class="btn">Skicka länk</button></div></form></div></div></section>')
    write("logga-in/", layout("sv", "logga-in/", "Logga in", "Inloggning för kockar och agenturen.", body, app="login"))
    write("min-zon/", layout("sv", "min-zon/", "Min zon", "Kockens zon.", '<div id="zone"></div>', app=True))
    write("admin/", layout("sv", "admin/", "Admin", "Agenturens admin.", '<div id="admin"></div>', app=True).replace('<a class="nav-d" href="#forfragningar">Förfrågningar</a>', '<a class="nav-d" href="#arshjul">Årshjul</a>').replace('href="#avtal">Avtal</a>', 'href="#avtal">Avtal</a><a class="nav-d" href="#nyheter">Nyheter</a><a class="nav-d" href="#anvandare">Användare</a>'))

    # SEO och GEO
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for path, alt in urls:
        lang = "en" if path.startswith("en/") else "sv"
        sv, en = (path, alt) if lang == "sv" else (alt, path)
        sm.append(f'<url><loc>{SITE_URL}/{path}</loc><xhtml:link rel="alternate" hreflang="sv" href="{SITE_URL}/{sv}"/><xhtml:link rel="alternate" hreflang="en" href="{SITE_URL}/{en}"/></url>')
    sm.append("</urlset>")
    (OUT / "sitemap.xml").write_text("\n".join(sm), encoding="utf-8")
    robots = "User-agent: *\nDisallow: /admin/\nDisallow: /min-zon/\nDisallow: /logga-in/\n"
    robots += f"\nSitemap: {SITE_URL}/sitemap.xml\n" if INDEXERA else "\n# Sajten är under uppbyggnad. Alla sidor har noindex tills INDEXERA sätts till True i bygg.py.\n"
    (OUT / "robots.txt").write_text(robots, encoding="utf-8")
    s = T["sv"]
    llms = ["# Gastronomy Agency", "", "> " + s["home_desc"], "",
            "Gastronomy Agency är en oberoende kockagentur i Stockholm. Agenturen förmedlar handplockade, meriterade kockar till företag och eventarrangörer. Koncept, film och foto görs tillsammans med reklambyrån Shiny Happy People.", "",
            "## Tjänster", ""] + [f"- {h}: {b}" for h, b in s["offers"]] + ["", "## Sidor", "",
            f"- [Kockar]({SITE_URL}/kockar/): alla kockar agenturen representerar", f"- [Om oss]({SITE_URL}/om-oss/): om agenturen, vanliga frågor",
            f"- [Kontakt]({SITE_URL}/kontakt/): bokningsförfrågan", f"- [Nyheter]({SITE_URL}/nyheter/): nyheter från agenturen och branschen",
            f"- [English]({SITE_URL}/en/): the site in English", "", "## Vanliga frågor", ""] + [f"- {q} {a}" for q, a in s["faq"]]
    (OUT / "llms.txt").write_text("\n".join(llms) + "\n", encoding="utf-8")
    print(f"Byggt {len(list(OUT.rglob('index.html')))} sidor till {OUT}")


if __name__ == "__main__":
    build()
