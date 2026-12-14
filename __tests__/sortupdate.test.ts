/* global describe,test,expect,beforeEach,CustomEvent */
/* eslint-env jest */
import sortable from '../src/html5sortable'

describe('sortupdate on connected lists', () => {
  let origin, destination, moving, staying, target

  const dataTransfer = () => ({
    setData: function () {},
    effectAllowed: 'all'
  })

  const dragStart = (element) => {
    const event = new CustomEvent('dragstart', { bubbles: true })
    event.dataTransfer = dataTransfer()
    element.dispatchEvent(event)
  }

  beforeEach(() => {
    document.body.innerHTML = `<ul class="origin">
      <li class="moving">Only</li>
      <li class="staying">Stays</li>
    </ul>
    <ul class="destination">
      <li class="target">Target</li>
    </ul>`
    origin = document.body.querySelector('.origin')
    destination = document.body.querySelector('.destination')
    moving = origin.querySelector('.moving')
    staying = origin.querySelector('.staying')
    target = destination.querySelector('.target')
    sortable([origin, destination], {
      items: 'li',
      acceptFrom: '.origin,.destination',
      placeholderClass: 'placeholder'
    })
  })

  const moveItem = (done, afterDrop) => {
    dragStart(moving)
    const over = new CustomEvent('dragover', { bubbles: true })
    over.dataTransfer = dataTransfer()
    over.pageX = 0
    over.pageY = 0
    target.dispatchEvent(over)
    setTimeout(() => {
      const placeholder = destination.querySelector('.placeholder')
      expect(placeholder).not.toBeNull()
      placeholder.dispatchEvent(new CustomEvent('drop', { bubbles: true }))
      afterDrop()
      done()
    }, 0)
  }

  test('fires on the list that lost its last item and on the list that received it', (done) => {
    staying.remove()
    const originEvents = []
    const destinationEvents = []
    origin.addEventListener('sortupdate', (event) => originEvents.push(event))
    destination.addEventListener('sortupdate', (event) => destinationEvents.push(event))

    moveItem(done, () => {
      expect(originEvents).toHaveLength(1)
      expect(destinationEvents).toHaveLength(1)
      expect(moving.parentElement).toBe(destination)
      expect(originEvents[0].detail.origin.container).toBe(origin)
      expect(originEvents[0].detail.origin.items).toHaveLength(0)
      expect(originEvents[0].detail.destination.container).toBe(destination)
      expect(destinationEvents[0].detail.item).toBe(moving)
    })
  })

  test('fires on both lists when the origin still has other items', (done) => {
    const fired = { origin: 0, destination: 0 }
    origin.addEventListener('sortupdate', () => { fired.origin += 1 })
    destination.addEventListener('sortupdate', () => { fired.destination += 1 })

    moveItem(done, () => {
      expect(fired).toEqual({ origin: 1, destination: 1 })
      expect(moving.parentElement).toBe(destination)
      expect(staying.parentElement).toBe(origin)
    })
  })

  test('fires once when an item is reordered inside a single list', (done) => {
    let fired = 0
    origin.addEventListener('sortupdate', () => { fired += 1 })
    dragStart(moving)
    const over = new CustomEvent('dragover', { bubbles: true })
    over.dataTransfer = dataTransfer()
    over.pageX = 0
    over.pageY = 20
    staying.dispatchEvent(over)
    setTimeout(() => {
      const placeholder = origin.querySelector('.placeholder')
      expect(placeholder).not.toBeNull()
      placeholder.dispatchEvent(new CustomEvent('drop', { bubbles: true }))
      expect(fired).toEqual(1)
      done()
    }, 0)
  })
})
