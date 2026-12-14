import store from './store'
/**
 * @param {Array|HTMLElement} element
 * @param {Function} callback
 * @param {string} event
 */
function addEventListener (element: Array<HTMLElement>|HTMLElement, eventName:string, callback: () => void) {
  if (element instanceof Array) {
    for (let i = 0; i < element.length; ++i) {
      addEventListener(element[i], eventName, callback)
    }
    return
  }
  element.addEventListener(eventName, callback)
  // Keep every callback. A second listener for the same event used to overwrite
  // the stored one, so removeEventListener could only detach the latest (#515).
  const key = `event${eventName}`
  const stored = store(element).getData(key)
  if (typeof stored === 'function') {
    store(element).setData(key, [stored, callback])
  } else if (Array.isArray(stored)) {
    stored.push(callback)
  } else {
    store(element).setData(key, callback)
  }
}
/**
 * @param {Array<HTMLElement>|HTMLElement} element
 * @param {string} eventName
 */
function removeEventListener (element: Array<HTMLElement>|HTMLElement, eventName: string) {
  if (element instanceof Array) {
    for (let i = 0; i < element.length; ++i) {
      removeEventListener(element[i], eventName)
    }
    return
  }
  const key = `event${eventName}`
  const stored = store(element).getData(key)
  const callbacks = Array.isArray(stored) ? stored.slice() : (typeof stored === 'function' ? [stored] : [])
  callbacks.forEach((callback) => {
    element.removeEventListener(eventName, callback)
  })
  store(element).deleteData(key)
}

export { addEventListener, removeEventListener }
