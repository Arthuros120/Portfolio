// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { clickEvent } from '../../app/utils/analytics'

/**
 * Builds a page fragment and returns the element to click in it.
 * @param html The fragment.
 * @returns Its element marked `data-click`.
 */
function clicked(html: string) {
  document.body.innerHTML = html
  return document.querySelector('[data-click]')
}

describe('clickEvent', () => {
  it('counts a CV download, the contact e-mail and a social profile', () => {
    expect(clickEvent(clicked('<a href="/cv/arthur-hamelin-cv-fr.pdf" download><span data-click>CV</span></a>'))).toBe('cv-download')
    expect(clickEvent(clicked('<section id="contact"><a data-click href="mailto:someone@example.com">Write</a></section>'))).toBe('mail')
    expect(clickEvent(clicked('<a data-click href="https://www.linkedin.com/in/someone">LinkedIn</a>'))).toBe('social')
  })

  it('counts nothing else', () => {
    expect(clickEvent(clicked('<a data-click href="mailto:someone@example.com">Legal notice e-mail</a>'))).toBeNull()
    expect(clickEvent(clicked('<a data-click href="/cv/arthur-hamelin-cv-fr.pdf">no download</a>'))).toBeNull()
    expect(clickEvent(clicked('<a data-click href="/mentions-legales">Legal</a>'))).toBeNull()
    expect(clickEvent(clicked('<button data-click>Menu</button>'))).toBeNull()
  })
})
