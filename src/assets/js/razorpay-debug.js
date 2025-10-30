// Razorpay Debug Helper
// This script helps debug Razorpay integration issues

window.RazorpayDebug = {
  // Check if Razorpay is loaded
  checkRazorpayStatus: function() {
    console.log('=== Razorpay Debug Status ===');
    console.log('Razorpay available:', typeof window.Razorpay !== 'undefined');
    console.log('Razorpay script in DOM:', !!document.querySelector('script[src*="razorpay"]'));
    console.log('Current URL:', window.location.href);
    console.log('User Agent:', navigator.userAgent);
    console.log('=== End Debug Status ===');
  },

  // Test Razorpay initialization
  testRazorpayInit: function() {
    if (typeof window.Razorpay === 'undefined') {
      console.error('Razorpay is not loaded');
      return false;
    }

    try {
      const testOptions = {
        key: 'test_key',
        amount: 100,
        currency: 'INR',
        name: 'Test',
        description: 'Test payment',
        handler: function(response) {
          console.log('Test payment response:', response);
        }
      };
      
      const rzp = new window.Razorpay(testOptions);
      console.log('Razorpay instance created successfully:', rzp);
      return true;
    } catch (error) {
      console.error('Error creating Razorpay instance:', error);
      return false;
    }
  },

  // Monitor for popup blockers
  checkPopupBlocker: function() {
    const popup = window.open('', '_blank', 'width=1,height=1');
    if (popup) {
      popup.close();
      console.log('Popup blocker: Not detected');
      return false;
    } else {
      console.warn('Popup blocker: Detected - this may prevent Razorpay modal from opening');
      return true;
    }
  },

  // Run all checks
  runAllChecks: function() {
    this.checkRazorpayStatus();
    this.testRazorpayInit();
    this.checkPopupBlocker();
  }
};

// Auto-run checks when script loads
document.addEventListener('DOMContentLoaded', function() {
  setTimeout(function() {
    if (window.RazorpayDebug) {
      window.RazorpayDebug.runAllChecks();
    }
  }, 2000);
});

// Make it available globally for manual testing
window.debugRazorpay = function() {
  window.RazorpayDebug.runAllChecks();
};

console.log('Razorpay Debug Helper loaded. Use debugRazorpay() to run manual checks.');
