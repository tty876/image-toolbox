 # Image Toolbox - Design Spec

 A browser-based image utility toolkit: compress, convert, crop, and watermark
 images entirely client-side with no server dependency.

 ## Goal

 Build a fast, free, privacy-first image toolbox as a single-page web
 application. Monetize long-term via SEO traffic + ads or premium feature gating.

 ## Architecture

 Pure client-side SPA: React 19 + Vite + Tailwind CSS 4 + React Router 7.
 All image processing runs through the browser Canvas API. Zero backend, zero
 image data leaves the user's machine. Deploy as static files to Vercel or
 GitHub Pages.

 ## Routes & Tools

| Route | Tool | Core Operations |
|-------|------|----------------|
| `/compress` | Image Compress | JPEG/WebP quality slider, resolution downscale |
| `/convert` | Format Convert | PNG <-> JPEG <-> WebP <-> BMP |
| `/crop` | Crop & Resize | Free-form crop box, exact dimension inputs |
| `/watermark` | Watermark | Text overlay or image overlay, position and opacity controls |

 ## Component Tree

 ```
 App
 +-- Layout
     +-- Header (Logo + Tool Navigation)
     +-- ToolPage (shared shell for each tool)
     |   +-- UploadZone (drag/drop, click, paste)
     |   +-- ControlPanel (tool-specific controls)
     |   +-- ImagePreview (before/after comparison)
     |   +-- DownloadButton
     +-- Footer
 ```

 ## Data Flow

 User uploads File -> read as Image -> draw to Canvas -> apply transforms ->
 canvas.toBlob() -> trigger download. Processing of large images is offloaded
 to OffscreenCanvas in a Web Worker to keep the main thread responsive.

 ## State Machine

 Every tool page uses a shared reducer pattern:
 `idle -> loaded -> processing -> done` with an `error` state reachable from
 any non-idle state.

 ## File Constraints

- Max single file: 50 MB
- Supported inputs: JPEG, PNG, WebP, BMP, GIF (converted to static), AVIF
- Supported outputs: JPEG, PNG, WebP, BMP
- Batch upload: up to 10 files at once, processed independently

 ## Error Handling

| Scenario | Behavior |
|----------|----------|
| Unsupported format | Toast: "Format not supported" |
| File > 50 MB | Rejected on upload with toast |
| Canvas processing failure | Fallback to main-thread retry; toast if still fails |
| One file fails in batch | Skip the failed file, continue others, summary report |
| Oversized preview | Previews constrained to 800px max width; downloads keep original resolution |

 ## Browser Support

 Chrome 90+, Firefox 90+, Edge 90+, Safari 15+.

 ## Estimated Size

 Approximately 15-20 source files covering components, hooks, worker logic,
 and routing.
