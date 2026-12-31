import SwiftUI
import WebKit

@main
struct TideArchiveApp: App {
    var body: some Scene {
        WindowGroup {
            TideGameView()
                .background(Color(red: 0.067, green: 0.094, blue: 0.082))
                .ignoresSafeArea()
                .statusBarHidden(true)
                .preferredColorScheme(.dark)
        }
    }
}

struct TideGameView: UIViewRepresentable {
    private static let saveKey = "BeneathTheTide.savedProgress.v1"

    func makeCoordinator() -> SaveBridge { SaveBridge() }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        let controller = configuration.userContentController
        let saved = UserDefaults.standard.string(forKey: Self.saveKey)
        let encodedSave = saved.flatMap { try? JSONEncoder().encode($0) }
            .flatMap { String(data: $0, encoding: .utf8) } ?? "null"
        let source = "window.TideNative = true; window.TideNativeSave = \(encodedSave);"
        controller.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        controller.add(context.coordinator, name: "saveProgress")

        let view = WKWebView(frame: .zero, configuration: configuration)
        let background = UIColor(red: 0.067, green: 0.094, blue: 0.082, alpha: 1)
        view.isOpaque = false
        view.backgroundColor = background
        view.underPageBackgroundColor = background
        view.scrollView.backgroundColor = background
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.scrollView.bounces = false
        view.allowsBackForwardNavigationGestures = false
        view.navigationDelegate = context.coordinator
        #if DEBUG
        view.isInspectable = true
        #endif

        if let page = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Game") {
            view.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        }
        return view
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    static func dismantleUIView(_ uiView: WKWebView, coordinator: SaveBridge) {
        uiView.configuration.userContentController.removeScriptMessageHandler(forName: "saveProgress")
        uiView.navigationDelegate = nil
    }

    final class SaveBridge: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.name == "saveProgress", message.frameInfo.isMainFrame,
                  let save = message.body as? String else { return }
            UserDefaults.standard.set(save, forKey: TideGameView.saveKey)
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            decisionHandler(navigationAction.request.url?.isFileURL == true ? .allow : .cancel)
        }
    }
}
