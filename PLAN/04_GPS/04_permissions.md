# Location Permissions

> **Document:** `04_GPS/04_permissions.md`  
> **Purpose:** Document the lifecycle of browser location permissions and how to handle edge cases.

---

## 1. The Browser Security Model

The Geolocation API is heavily restricted because user location is highly sensitive personal data.
1. **HTTPS Only:** The API will instantly throw an error (or be undefined) if accessed over `http://` (with the exception of `localhost` for development).
2. **User Gesture Required:** While technically you can request location on page load, modern browsers and UX best practices strongly suggest requesting it *only* after a user gesture (e.g., clicking a "Find Me" button).
3. **Irrevocable from JS:** Once a user clicks "Block" in the browser prompt, JavaScript cannot prompt them again. The user must manually dig into their browser settings to unblock the site.

---

## 2. Permission States

The permission can be in one of three states:
- `prompt`: The user has not been asked yet. Calling `getCurrentPosition` will show the browser popup.
- `granted`: The user clicked Allow. The app will receive coordinates.
- `denied`: The user clicked Block. The app will immediately receive a `PERMISSION_DENIED` error.

You can silently check the current state without triggering the prompt using the Permissions API:

```typescript
navigator.permissions.query({ name: 'geolocation' }).then((result) => {
  if (result.state === 'granted') {
    // We can auto-start tracking
  } else if (result.state === 'prompt') {
    // Show a button explaining why we need location
  } else if (result.state === 'denied') {
    // Show UI explaining how to unblock in browser settings
  }
});
```
*(Note: iOS Safari support for the Permissions API is inconsistent, so we rely primarily on handling the error callback of `watchPosition`).*

---

## 3. Handling the "Denied" State (Crucial UX)

Because JavaScript cannot re-prompt a blocked user, the UI must handle the `denied` state gracefully.

If the error code is `1` (PERMISSION_DENIED):
1. **Do not** show a "Retry" button (it will instantly fail again).
2. **Do** show clear instructions on how to fix it.
3. Example message: *"Location access is blocked. To use navigation, please click the lock icon 🔒 next to the URL bar and allow Location."*

---

**Previous:** [Accuracy](./03_accuracy.md) | **Next:** [Location Updates](./05_location_updates.md)
