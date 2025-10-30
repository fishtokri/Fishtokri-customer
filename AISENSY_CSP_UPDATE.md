# AiSensy CSP Update - Additional Domain Fix

## 🚨 **Additional CSP Error Found**

**New Error**: 
```
Refused to connect to 'https://wa.aisensy.com/widget-details/FxrHPZ' because it violates the following Content Security Policy directive: "connect-src ..."
```

**Source**: `integration-plugin.js:33`

## ✅ **Quick Fix Applied**

### **Problem**:
The AiSensy widget script loads from CloudFront but then tries to connect to `https://wa.aisensy.com` for widget configuration and API calls.

### **Solution**:
Added `https://wa.aisensy.com` to the `connect-src` directive.

### **Updated CSP**:
```xml
<!-- Before -->
connect-src 'self' https://fishapi.antllp.com https://backend.aisensy.com https://d3mkw6s8thqya7.cloudfront.net https://fonts.gstatic.com https://fonts.googleapis.com

<!-- After -->
connect-src 'self' https://fishapi.antllp.com https://backend.aisensy.com https://wa.aisensy.com https://d3mkw6s8thqya7.cloudfront.net https://fonts.gstatic.com https://fonts.googleapis.com
```

## 📋 **Complete AiSensy Domain List**

Your CSP now includes all required AiSensy domains:

### **Script Loading**:
- `https://d3mkw6s8thqya7.cloudfront.net` - Widget script delivery

### **API Connections**:
- `https://backend.aisensy.com` - Backend API (existing)
- `https://wa.aisensy.com` - Widget API endpoints (newly added)

## 🔧 **Files Updated**

1. **web.config** - Main configuration file
2. **web.config.minimal** - Minimal configuration file
3. **CSP_SERVICE_WORKER_FIX.md** - Updated documentation

## 🚀 **Deployment**

The fix has been applied to both configuration files. Deploy either:

```powershell
# Option 1: Use main web.config
Copy-Item "web.config" "C:\inetpub\vhost\stagging\fishtokri\browser\web.config"

# Option 2: Use minimal web.config (if main version has issues)
Copy-Item "web.config.minimal" "C:\inetpub\vhost\stagging\fishtokri\browser\web.config"

# Restart application pool
Restart-WebAppPool -Name "YourAppPoolName"
```

## ✅ **Expected Results**

After this update:
- ✅ **AiSensy widget** loads completely without CSP errors
- ✅ **Widget configuration** fetches successfully from `wa.aisensy.com`
- ✅ **WhatsApp integration** works properly
- ✅ **All other functionality** remains intact

## 🔍 **Testing**

1. **Deploy the updated configuration**
2. **Clear browser cache** and reload
3. **Open DevTools Console** - should see no CSP errors
4. **Test AiSensy widget**:
   - Widget should appear on the page
   - Click the widget to test functionality
   - Verify WhatsApp integration works

## 📝 **Summary**

This was a follow-up fix to handle the complete AiSensy integration. The widget requires access to multiple domains:

1. **CloudFront** for script delivery
2. **backend.aisensy.com** for backend API
3. **wa.aisensy.com** for widget-specific API calls

All three domains are now properly included in the CSP `connect-src` directive, ensuring the AiSensy WhatsApp widget functions completely without security policy violations.
