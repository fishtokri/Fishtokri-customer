/**
 * jQuery Compatibility Shim
 * Ensures jQuery is available globally for legacy scripts
 */

// Ensure jQuery is available globally
if (typeof window !== 'undefined' && typeof window.jQuery !== 'undefined') {
  // jQuery is already loaded, make sure $ is available
  if (typeof window.$ === 'undefined') {
    window.$ = window.jQuery;
  }
} else if (typeof window !== 'undefined') {
  // Provide a minimal jQuery-like object for basic functionality
  window.$ = window.jQuery = function(selector) {
    var elements = [];

    if (typeof selector === 'string') {
      try {
        elements = Array.from(document.querySelectorAll(selector));
      } catch (e) {
        elements = [];
      }
    } else if (selector && selector.nodeType) {
      elements = [selector];
    } else if (selector && typeof selector.length === 'number') {
      elements = Array.from(selector);
    }

    if (typeof selector === 'function') {
      // Handle $(document).ready()
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', selector);
      } else {
        selector();
      }
      return window.$;
    }

    var jQueryObject = {
      length: elements.length,
      each: function(callback) {
        for (var i = 0; i < elements.length; i++) {
          callback.call(elements[i], i, elements[i]);
        }
        return this;
      },
      on: function() { return this; },
      off: function() { return this; },
      click: function() { return this; },
      ready: function(fn) {
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', fn);
        } else {
          fn();
        }
        return this;
      },
        addClass: function() { return this; },
        removeClass: function() { return this; },
        toggleClass: function() { return this; },
        hide: function() { return this; },
        show: function() { return this; },
        fadeIn: function() { return this; },
        fadeOut: function() { return this; },
        slideUp: function() { return this; },
        slideDown: function() { return this; },
        animate: function() { return this; },
        css: function() { return this; },
        attr: function() { return this; },
        prop: function() { return this; },
        val: function() { return this; },
        text: function() { return this; },
        html: function() { return this; },
        append: function() { return this; },
        prepend: function() { return this; },
        remove: function() { return this; },
        find: function() { return this; },
        parent: function() { return this; },
        children: function() { return this; },
        siblings: function() { return this; },
        next: function() { return this; },
        prev: function() { return this; },
        first: function() { return this; },
        last: function() { return this; },
        eq: function() { return this; },
        get: function() { return null; },
        index: function() { return -1; },
        data: function() { return this; },
        trigger: function() { return this; },
        // Add elevateZoom method to each jQuery object
        elevateZoom: function(options) {
          console.log('elevateZoom called with options:', options);
          return this.each(function() {
            // Basic zoom functionality placeholder
            if (this && this.style) {
              this.style.cursor = 'zoom-in';
            }
          });
        },
        removeData: function(key) {
          console.log('removeData called for:', key);
          return this;
        }
      };

      // Copy elements to the jQuery object for array-like access
      for (var i = 0; i < elements.length; i++) {
        jQueryObject[i] = elements[i];
      }

      return jQueryObject;
  };

  // Add some static methods
  window.$.extend = function(target, source) {
    for (var key in source) {
      if (source.hasOwnProperty(key)) {
        target[key] = source[key];
      }
    }
    return target;
  };

  window.$.each = function(obj, callback) {
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i++) {
        callback.call(obj[i], i, obj[i]);
      }
    } else {
      for (var key in obj) {
        if (obj.hasOwnProperty(key)) {
          callback.call(obj[key], key, obj[key]);
        }
      }
    }
    return obj;
  };

  window.$.ajax = function(options) {
    console.warn('jQuery AJAX called but not implemented. Use Angular HttpClient instead.');
    return {
      done: function() { return this; },
      fail: function() { return this; },
      always: function() { return this; }
    };
  };

  window.$.get = function() {
    console.warn('jQuery GET called but not implemented. Use Angular HttpClient instead.');
    return window.$.ajax();
  };

  window.$.post = function() {
    console.warn('jQuery POST called but not implemented. Use Angular HttpClient instead.');
    return window.$.ajax();
  };

  // elevateZoom is already implemented in the jQuery object above

  console.log('jQuery compatibility shim with elevateZoom loaded');
}
