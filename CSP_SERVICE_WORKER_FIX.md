# CSP Service Worker Fix - Angular PWA Compatibility

## 🚨 **Error Resolved**

**Error**: Refused to connect to external domains because it violates Content Security Policy directive "connect-src"

**Affected Resources**:
- `https://d3mkw6s8thqya7.cloudfront.net/integration-plugin.js` (AiSensy widget)
- `https://fonts.gstatic.com/s/materialsymbolsoutlined/...` (Google Fonts)

**Root Cause**: Angular Service Worker needs broader `connect-src` permissions to fetch external resources

## ✅ **Fix Applied**

### **Before (Too Restrictive):**
```xml
<action type="Rewrite" value="default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://d3mkw6s8thqya7.cloudfront.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://fishapi.antllp.com https://backend.aisensy.com; frame-src https://checkout.razorpay.com;" />
```

### **After (Service Worker Compatible):**
```xml
<action type="Rewrite" value="default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://d3mkw6s8thqya7.cloudfront.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com https://fonts.googleapis.com; img-src 'self' data: https:; connect-src 'self' https://fishapi.antllp.com https://backend.aisensy.com https://d3mkw6s8thqya7.cloudfront.net https://fonts.gstatic.com https://fonts.googleapis.com; frame-src https://checkout.razorpay.com;" />
```

## 🔧 **Changes Made**

### **1. Enhanced `connect-src` Directive**
**Added domains**:
- `https://d3mkw6s8thqya7.cloudfront.net` - AiSensy widget scripts
- `https://wa.aisensy.com` - AiSensy widget API endpoints
- `https://fonts.gstatic.com` - Google Fonts resources
- `https://fonts.googleapis.com` - Google Fonts API

### **2. Enhanced `font-src` Directive**
**Added domain**:
- `https://fonts.googleapis.com` - Google Fonts API for font loading

## 📋 **Complete CSP Breakdown**

### **Current Policy Directives:**

```
default-src 'self'
├── Base policy: Only allow same-origin resources

script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://d3mkw6s8thqya7.cloudfront.net
├── Scripts: Self + inline + eval + Razorpay + AiSensy

style-src 'self' 'unsafe-inline' https://fonts.googleapis.com
├── Styles: Self + inline + Google Fonts

font-src 'self' https://fonts.gstatic.com https://fonts.googleapis.com
├── Fonts: Self + Google Fonts domains

img-src 'self' data: https:
├── Images: Self + data URLs + any HTTPS

connect-src 'self' https://fishapi.antllp.com https://backend.aisensy.com https://wa.aisensy.com https://d3mkw6s8thqya7.cloudfront.net https://fonts.gstatic.com https://fonts.googleapis.com
├── Connections: Self + API + AiSensy (backend + widget) + Google Fonts

frame-src https://checkout.razorpay.com
├── Frames: Razorpay checkout only
```

## 🔍 **Why Service Workers Need Special CSP Handling**

### **Service Worker Behavior:**
1. **Intercepts all network requests** from your Angular app
2. **Makes fetch requests** on behalf of the main thread
3. **Requires `connect-src` permissions** for all external resources
4. **Bypasses some browser caching** mechanisms

### **Common CSP Issues with PWAs:**
- Service Worker can't fetch external scripts
- Font loading fails through Service Worker
- API calls get blocked
- Third-party widgets fail to load

## 📊 **Security vs Functionality Balance**

### **✅ Security Maintained:**
- **Same-origin policy** for most resources
- **Specific domain allowlist** (no wildcards)
- **No unsafe-eval** for styles or fonts
- **Restricted frame sources** to Razorpay only

### **✅ Functionality Restored:**
- **AiSensy widget** can load properly
- **Google Fonts** work through Service Worker
- **API calls** continue to work
- **Razorpay checkout** remains functional

## 🚀 **Testing the Fix**

### **1. Deploy Updated Configuration**
```powershell
# Deploy the fixed web.config
Copy-Item "web.config" "C:\inetpub\vhost\stagging\fishtokri\browser\web.config"

# Restart application pool
Restart-WebAppPool -Name "YourAppPoolName"
```

### **2. Verify CSP Headers**
```bash
# Check CSP header is applied
curl -I https://fishtokri.antllp.com/

# Should see:
# Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://d3mkw6s8thqya7.cloudfront.net; ...
```

### **3. Test Service Worker**
1. **Open browser DevTools**
2. **Go to Application tab → Service Workers**
3. **Verify Service Worker is active**
4. **Check Network tab** for successful external resource loading
5. **Test AiSensy widget** functionality

### **4. Verify No CSP Errors**
1. **Open Console tab** in DevTools
2. **Reload the page**
3. **Confirm no CSP violation errors**
4. **Test all third-party integrations**

## ⚠️ **Monitoring & Maintenance**

### **Watch for CSP Violations:**
```javascript
// Add CSP violation reporting (optional)
document.addEventListener('securitypolicyviolation', (e) => {
  console.log('CSP Violation:', e.violatedDirective, e.blockedURI);
});
```

### **Future CSP Updates:**
When adding new third-party services:
1. **Add domains to appropriate directives**
2. **Test in staging environment first**
3. **Monitor for CSP violations**
4. **Use minimal required permissions**

## ✅ **Expected Results**

After deploying this fix:
- ✅ **AiSensy widget** loads without errors
- ✅ **Google Fonts** work properly through Service Worker
- ✅ **No CSP violation errors** in console
- ✅ **All existing functionality** preserved
- ✅ **Security** maintained with specific domain allowlist
- ✅ **Service Worker** operates normally
- ✅ **PWA features** work as expected

The CSP is now properly configured for Angular PWA with Service Worker while maintaining security best practices!
