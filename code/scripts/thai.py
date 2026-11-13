"""The test scripts read the Thai copy, but the app opens in English since 13 Nov 2026.
thai_first(browser) makes every page this browser opens start in Thai (unless a test switches the language itself)."""
TH = "try { if (!localStorage.getItem('captures-id-lang')) localStorage.setItem('captures-id-lang', 'th') } catch (e) {}"


def thai_first(b):
    new_context = b.new_context

    def ctx(*a, **k):
        c = new_context(*a, **k)
        c.add_init_script(TH)
        return c

    def page(*a, **k):
        return ctx(*a, **k).new_page()

    b.new_context, b.new_page = ctx, page
    return b
