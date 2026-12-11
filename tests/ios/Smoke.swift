import XCTest
import StoreKitTest

final class Smoke: XCTestCase {
  func testRunAndPaywallVariantB() throws {
    continueAfterFailure = false
    let session = try SKTestSession(configurationFileNamed: "Evade")
    session.disableDialogs = true
    session.clearTransactions()
    let app = XCUIApplication(bundleIdentifier: "com.liorpolak.evade")
    app.launchArguments = ["-uitest", "YES", "-rc.paywall_variant", "b", "-rc.rating_prompt_after_tasks", "0"]
    app.launch()
    let skip = app.buttons.matching(NSPredicate(format: "label ==[c] %@", "Skip")).firstMatch
    if skip.waitForExistence(timeout: 10) { skip.tap() }
    XCTAssertTrue(app.buttons["Play"].waitForExistence(timeout: 15), app.debugDescription)
    app.buttons["Play"].tap()
    let center = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
    center.press(forDuration: 0.2, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.55, dy: 0.5)))
    XCTAssertTrue(app.buttons["Share score"].waitForExistence(timeout: 8), app.debugDescription)
    let result = XCTAttachment(screenshot: app.screenshot()); result.name = "finished-run"; result.lifetime = .keepAlways; add(result)
    app.buttons["Menu"].tap()
    XCTAssertTrue(app.buttons["SETTINGS"].waitForExistence(timeout: 5))
    app.buttons["SETTINGS"].tap()
    app.swipeUp()
    let remove = app.buttons["Remove Ads"]
    XCTAssertTrue(remove.waitForExistence(timeout: 10), app.debugDescription)
    remove.tap()
    XCTAssertTrue(app.buttons["Close"].waitForExistence(timeout: 5), app.debugDescription)
    XCTAssertTrue(app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "Play ad-free")).firstMatch.exists)
    let b = XCTAttachment(screenshot: app.screenshot()); b.name = "paywall-variant-b"; b.lifetime = .keepAlways; add(b)
    app.buttons["Close"].tap()
  }
  func testRevenueCatStoreKitShardRecovery() throws {
    continueAfterFailure = false
    let session = try SKTestSession(configurationFileNamed: "Evade")
    session.disableDialogs = true
    session.clearTransactions()
    let app = XCUIApplication(bundleIdentifier: "com.liorpolak.evade")
    app.launchArguments = ["-uitest", "YES", "-rc.rating_prompt_after_tasks", "0"]
    app.launch()
    let balance = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Diamonds:")).firstMatch
    XCTAssertTrue(balance.waitForExistence(timeout: 30), app.debugDescription)
    let previous = Int(balance.label.components(separatedBy: CharacterSet.decimalDigits.inverted).joined()) ?? 0
    balance.tap()
    let buy = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Buy 100 diamonds")).firstMatch
    XCTAssertTrue(buy.waitForExistence(timeout: 45), app.debugDescription)
    buy.tap()
    app.buttons["Dismiss diamonds sheet"].tap()
    let delivered = expectation(for: NSPredicate(format: "label BEGINSWITH %@", "Diamonds: \(previous + 100)"), evaluatedWith: balance)
    wait(for: [delivered], timeout: 45)
    app.terminate()
    app.launch()
    XCTAssertTrue(balance.waitForExistence(timeout: 15))
    XCTAssertTrue(balance.label.hasPrefix("Diamonds: \(previous + 100)"), balance.label)
    app.terminate()
    _ = try session.buyProduct(identifier: "com.liorpolak.evade.diamonds100")
    app.launch()
    let recovered = expectation(for: NSPredicate(format: "label BEGINSWITH %@", "Diamonds: \(previous + 200)"), evaluatedWith: balance)
    wait(for: [recovered], timeout: 45)
  }

}
