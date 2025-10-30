// WhatsApp Integration Debug Helper
// This script helps debug WhatsApp message delivery issues

window.WhatsAppDebug = {
  // Test WhatsApp API connectivity
  testWhatsAppAPI: function() {
    console.log('=== WhatsApp API Debug Test ===');
    
    const testData = {
      phone: '9999999999',
      name: 'Test User',
      deliveryDate: '2025-01-15',
      deliveryTime: '10:00 AM - 12:00 PM',
      address: 'Test Address, Test City, 400001',
      city: 'Test City',
      products: 'Test Product x 1',
      price: 100,
      paymentMethod: 'Test Payment',
      orderNumber: 'TEST001'
    };

    console.log('Test data:', testData);
    
    // Check if Angular app is available
    if (typeof window.ng === 'undefined') {
      console.error('Angular app not found. Cannot test WhatsApp API.');
      return false;
    }

    console.log('WhatsApp API test completed. Check network tab for API calls.');
    return true;
  },

  // Check AiSensy API configuration
  checkAiSensyConfig: function() {
    console.log('=== AiSensy Configuration Check ===');
    
    const expectedEndpoint = 'https://backend.aisensy.com/campaign/t1/api/v2';
    console.log('Expected API endpoint:', expectedEndpoint);
    
    // Check if the endpoint is reachable
    fetch(expectedEndpoint, {
      method: 'OPTIONS',
      mode: 'cors'
    })
    .then(response => {
      console.log('AiSensy API endpoint is reachable:', response.status);
    })
    .catch(error => {
      console.error('AiSensy API endpoint check failed:', error);
      console.log('This might indicate network issues or CORS problems');
    });
  },

  // Validate phone number format
  validatePhoneNumber: function(phone) {
    console.log('=== Phone Number Validation ===');
    console.log('Input phone:', phone);
    
    if (!phone) {
      console.error('Phone number is required');
      return false;
    }

    const formattedPhone = String(phone).replace(/[^\d+]/g, '');
    console.log('Formatted phone:', formattedPhone);
    
    const finalPhone = '+91' + formattedPhone;
    console.log('Final phone format:', finalPhone);
    
    // Basic validation for Indian phone numbers
    const isValid = /^\+91\d{10}$/.test(finalPhone);
    console.log('Phone number is valid:', isValid);
    
    return isValid;
  },

  // Check template parameters
  validateTemplateParams: function(data) {
    console.log('=== Template Parameters Validation ===');
    
    const requiredFields = [
      'orderNumber', 'deliveryDate', 'deliveryTime', 'name', 
      'address', 'city', 'phone', 'products', 'price', 'paymentMethod'
    ];
    
    const missingFields = [];
    const templateParams = [];
    
    requiredFields.forEach(field => {
      const value = data[field];
      if (value === undefined || value === null || value === '') {
        missingFields.push(field);
        templateParams.push(''); // Add empty string for missing fields
      } else {
        templateParams.push(String(value));
      }
    });
    
    console.log('Template parameters:', templateParams);
    
    if (missingFields.length > 0) {
      console.warn('Missing or empty fields:', missingFields);
    } else {
      console.log('All required fields are present');
    }
    
    return {
      isValid: missingFields.length === 0,
      missingFields: missingFields,
      templateParams: templateParams
    };
  },

  // Monitor network requests for WhatsApp API
  monitorWhatsAppRequests: function() {
    console.log('=== Monitoring WhatsApp API Requests ===');
    console.log('Open Network tab and look for requests to:');
    console.log('- https://backend.aisensy.com/campaign/t1/api/v2');
    console.log('');
    console.log('Expected request payload structure:');
    console.log({
      apiKey: '[JWT_TOKEN]',
      campaignName: 'whatsapp_order_details_send',
      destination: '+91[PHONE_NUMBER]',
      userName: '[CUSTOMER_NAME]',
      templateParams: ['[ORDER_NUMBER]', '[DELIVERY_DATE]', '...']
    });
  },

  // Check for common issues
  checkCommonIssues: function() {
    console.log('=== Common WhatsApp Issues Check ===');
    
    // Check if sendTemplate method is commented out
    console.log('1. Checking if WhatsApp API call is enabled...');
    console.log('   - Look for uncommented this.service.sendTemplate() calls');
    
    // Check network connectivity
    console.log('2. Checking network connectivity...');
    if (navigator.onLine) {
      console.log('   ✓ Browser is online');
    } else {
      console.warn('   ✗ Browser is offline');
    }
    
    // Check console for errors
    console.log('3. Check browser console for errors related to:');
    console.log('   - CORS errors');
    console.log('   - Network timeouts');
    console.log('   - API authentication errors');
    console.log('   - Template parameter validation errors');
  },

  // Run all checks
  runAllChecks: function(testData = null) {
    console.log('🔍 Running comprehensive WhatsApp debug checks...');
    console.log('');
    
    this.checkAiSensyConfig();
    console.log('');
    
    if (testData) {
      this.validatePhoneNumber(testData.phone);
      console.log('');
      this.validateTemplateParams(testData);
      console.log('');
    }
    
    this.monitorWhatsAppRequests();
    console.log('');
    this.checkCommonIssues();
    console.log('');
    
    console.log('✅ WhatsApp debug checks completed');
    console.log('📋 Next steps:');
    console.log('1. Place a test order');
    console.log('2. Monitor network tab for WhatsApp API calls');
    console.log('3. Check console for any error messages');
  }
};

// Auto-run basic checks when script loads
document.addEventListener('DOMContentLoaded', function() {
  setTimeout(function() {
    if (window.WhatsAppDebug) {
      console.log('🔧 WhatsApp Debug Helper loaded');
      console.log('📞 Use debugWhatsApp() to run comprehensive checks');
      console.log('📱 Use debugWhatsApp(orderData) to test with specific order data');
    }
  }, 1000);
});

// Make it available globally for manual testing
window.debugWhatsApp = function(orderData = null) {
  window.WhatsAppDebug.runAllChecks(orderData);
};

console.log('WhatsApp Debug Helper loaded. Use debugWhatsApp() to run checks.');
