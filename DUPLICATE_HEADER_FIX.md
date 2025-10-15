# Duplicate Header Fix - IIS Configuration Error

## 🚨 **Error Resolved**

**Error**: Cannot add duplicate collection entry of type 'add' with unique key attribute 'name' set to 'Link'

**Cause**: Multiple `<add name="Link">` elements in the `<customHeaders>` section

## ✅ **Fix Applied**

### **Before (Causing Error):**
```xml
<customHeaders>
  <add name="Link" value="&lt;https://fonts.googleapis.com&gt;; rel=dns-prefetch" />
  <add name="Link" value="&lt;https://fonts.gstatic.com&gt;; rel=dns-prefetch" />
  <add name="Link" value="&lt;https://fishapi.antllp.com&gt;; rel=dns-prefetch" />
  <add name="Link" value="&lt;https://backend.aisensy.com&gt;; rel=dns-prefetch" />
  <add name="Link" value="&lt;https://checkout.razorpay.com&gt;; rel=dns-prefetch" />
</customHeaders>
```

### **After (Fixed):**
```xml
<customHeaders>
  <add name="Link" value="&lt;https://fonts.googleapis.com&gt;; rel=dns-prefetch, &lt;https://fonts.gstatic.com&gt;; rel=dns-prefetch, &lt;https://fishapi.antllp.com&gt;; rel=dns-prefetch, &lt;https://backend.aisensy.com&gt;; rel=dns-prefetch, &lt;https://checkout.razorpay.com&gt;; rel=dns-prefetch" />
</customHeaders>
```

## 🔧 **Technical Explanation**

### **IIS Header Rules:**
- Each header name must be unique in the `<customHeaders>` collection
- Multiple values for the same header must be comma-separated in a single `<add>` element
- This follows HTTP/1.1 specification for multiple header values

### **DNS Prefetch Optimization:**
The combined Link header will still provide the same performance benefits:
- **DNS prefetch** for Google Fonts domains
- **DNS prefetch** for your API server
- **DNS prefetch** for AiSensy and Razorpay
- **Reduced connection time** for external resources

## 📊 **Current Header Configuration**

Your web.config now has these **unique** headers:

```xml
<customHeaders>
  <remove name="X-Powered-By" />
  <remove name="Server" />
  
  <!-- Performance headers -->
  <add name="Cache-Control" value="public, max-age=3600" />
  <add name="X-DNS-Prefetch-Control" value="on" />
  <add name="X-UA-Compatible" value="IE=edge" />
  
  <!-- Combined DNS prefetch -->
  <add name="Link" value="..." />
  
  <!-- Security headers -->
  <add name="X-Download-Options" value="noopen" />
  <add name="X-Permitted-Cross-Domain-Policies" value="none" />
</customHeaders>
```

## ✅ **Verification**

### **Test the Configuration:**
```powershell
# Deploy the fixed web.config
Copy-Item "web.config" "C:\inetpub\vhost\stagging\fishtokri\browser\web.config"

# Restart application pool
Restart-WebAppPool -Name "YourAppPoolName"
```

### **Verify Headers:**
```bash
# Check that DNS prefetch headers are working
curl -I https://fishtokri.antllp.com/

# Should see:
# Link: <https://fonts.googleapis.com>; rel=dns-prefetch, <https://fonts.gstatic.com>; rel=dns-prefetch, ...
```

## 🚀 **Expected Results**

### **Performance Benefits Maintained:**
- ✅ **DNS prefetch** for all external domains
- ✅ **Reduced connection time** for Google Fonts
- ✅ **Faster API calls** to fishapi.antllp.com
- ✅ **Improved loading** for AiSensy and Razorpay widgets

### **Cache Optimization Still Working:**
- ✅ **JavaScript chunks**: 1-year cache
- ✅ **CSS files**: 1-year cache
- ✅ **Font files**: 1-year cache
- ✅ **Images**: 30-day cache

## 🔍 **Common IIS Header Issues**

### **1. Duplicate Names**
```xml
<!-- ❌ Wrong -->
<add name="Cache-Control" value="public" />
<add name="Cache-Control" value="max-age=3600" />

<!-- ✅ Correct -->
<add name="Cache-Control" value="public, max-age=3600" />
```

### **2. Case Sensitivity**
```xml
<!-- ❌ These are considered different -->
<add name="cache-control" value="..." />
<add name="Cache-Control" value="..." />

<!-- ✅ Use consistent casing -->
<add name="Cache-Control" value="..." />
```

### **3. Special Characters**
```xml
<!-- ✅ Properly encoded -->
<add name="Link" value="&lt;https://example.com&gt;; rel=dns-prefetch" />
```

## 📝 **Summary**

The duplicate Link header error has been resolved by:
1. **Combining multiple DNS prefetch directives** into a single Link header
2. **Maintaining all performance benefits** of DNS prefetching
3. **Following IIS configuration best practices** for header management
4. **Preserving all cache optimizations** and security headers

Your web.config should now deploy successfully without configuration errors while maintaining all the performance optimizations!
