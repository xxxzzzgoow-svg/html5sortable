/* global describe,test,expect,jest */
/* eslint-env jest */
import sortable from '../src/html5sortable'
import { addEventListener, removeEventListener } from '../src/eventListener'

describe('event listener storage', () => {
  test('removes every listener registered for the same event name', () => {
    const element = document.createElement('div')
    const first = jest.fn()
    const second = jest.fn()

    addEventListener(element, 'dragenter', first)
    addEventListener(element, 'dragenter', second)
    removeEventListener(element, 'dragenter')
    element.dispatchEvent(new Event('dragenter'))

    expect(first).not.toHaveBeenCalled()
    expect(second).not.toHaveBeenCalled()
  })

  test('destroy detaches both dragenter listeners on a sortable', () => {
    document.body.innerHTML = '<ul class="sortable"><li class="item">Item</li></ul>'
    const ul = document.body.querySelector('.sortable')
    const added = []
    const removed = []
    const realAdd = ul.addEventListener.bind(ul)
    const realRemove = ul.removeEventListener.bind(ul)

    ul.addEventListener = (type, callback, options) => {
      added.push({ type, callback })
      return realAdd(type, callback, options)
    }
    ul.removeEventListener = (type, callback, options) => {
      removed.push({ type, callback })
      return realRemove(type, callback, options)
    }

    sortable(ul, { items: 'li' })
    sortable(ul, 'destroy')

    const addedEnter = added.filter((entry) => entry.type === 'dragenter').map((entry) => entry.callback)
    const removedEnter = removed.filter((entry) => entry.type === 'dragenter').map((entry) => entry.callback)

    expect(addedEnter.length).toBeGreaterThan(1)
    addedEnter.forEach((callback) => {
      expect(removedEnter.indexOf(callback)).not.toEqual(-1)
    })
  })
})
