/* global describe,test,expect,beforeEach,CustomEvent */
/* eslint-env jest */
import sortable from '../src/html5sortable'

describe('items excluded from sorting', () => {
  let ul, sortableItem, excludedItem, excludedChild, otherExcluded

  const dataTransfer = () => ({
    setData: function () {},
    effectAllowed: 'all'
  })

  const dragStart = (element) => {
    const event = new CustomEvent('dragstart', { bubbles: true, cancelable: true })
    event.dataTransfer = dataTransfer()
    element.dispatchEvent(event)
    return event
  }

  beforeEach(() => {
    document.body.innerHTML = `<ul class="sortable">
      <li class="sortable-item">A</li>
      <li class="disabled excluded"><span class="inner">B</span></li>
      <li class="disabled other">C</li>
    </ul>`
    ul = document.body.querySelector('.sortable')
    sortableItem = ul.querySelector('.sortable-item')
    excludedItem = ul.querySelector('.excluded')
    excludedChild = ul.querySelector('.inner')
    otherExcluded = ul.querySelector('.other')
    sortable(ul, {
      items: 'li:not(.disabled)'
    })
  })

  test('marks excluded children as not draggable', () => {
    expect(sortableItem.getAttribute('draggable')).toEqual('true')
    expect(excludedItem.getAttribute('draggable')).toEqual('false')
    expect(otherExcluded.getAttribute('draggable')).toEqual('false')
  })

  test('does not start a sort from an excluded item', () => {
    const event = dragStart(excludedItem)

    expect(excludedItem.getAttribute('aria-grabbed')).toBeNull()
    expect(excludedItem.classList.contains('sortable-dragging')).toBe(false)
    expect(event.defaultPrevented).toBe(false)
  })

  test('does not start a sort from a child of an excluded item', () => {
    const event = dragStart(excludedChild)

    expect(excludedItem.classList.contains('sortable-dragging')).toBe(false)
    expect(excludedChild.classList.contains('sortable-dragging')).toBe(false)
    expect(excludedItem.getAttribute('aria-grabbed')).toBeNull()
    expect(event.defaultPrevented).toBe(true)
  })

  test('still starts a sort from an included item', () => {
    dragStart(sortableItem)

    expect(sortableItem.getAttribute('aria-grabbed')).toEqual('true')
    expect(sortableItem.classList.contains('sortable-dragging')).toBe(true)
  })

  test('keeps excluded items undraggable after disable and enable', () => {
    sortable(ul, 'disable')
    expect(sortableItem.getAttribute('draggable')).toEqual('false')
    expect(excludedItem.getAttribute('draggable')).toEqual('false')

    sortable(ul, 'enable')
    expect(sortableItem.getAttribute('draggable')).toEqual('true')
    expect(excludedItem.getAttribute('draggable')).toEqual('false')
    expect(otherExcluded.getAttribute('draggable')).toEqual('false')
  })

  test('does not make an excluded item sortable after a sortable item is dragged across it', (done) => {
    dragStart(sortableItem)
    const event = new CustomEvent('dragover', { bubbles: true })
    event.dataTransfer = dataTransfer()
    event.pageX = 0
    event.pageY = 0
    excludedItem.dispatchEvent(event)

    setTimeout(() => {
      const placeholder = ul.querySelector('.sortable-placeholder')
      expect(placeholder).not.toBeNull()
      placeholder.dispatchEvent(new CustomEvent('drop', { bubbles: true }))
      sortableItem.dispatchEvent(new CustomEvent('dragend', { bubbles: true }))

      expect(excludedItem.getAttribute('draggable')).toEqual('false')
      expect(otherExcluded.getAttribute('draggable')).toEqual('false')

      dragStart(excludedItem)
      expect(excludedItem.getAttribute('aria-grabbed')).toBeNull()
      expect(excludedItem.classList.contains('sortable-dragging')).toBe(false)
      done()
    }, 0)
  })

  test('removes the draggable marker from excluded items on destroy', () => {
    sortable(ul, 'destroy')

    expect(excludedItem.getAttribute('draggable')).toBeNull()
    expect(otherExcluded.getAttribute('draggable')).toBeNull()
    expect(sortableItem.getAttribute('draggable')).toBeNull()
  })
})
