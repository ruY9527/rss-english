import Foundation

struct User: Codable, Identifiable {
    let id: Int
    let email: String
    let name: String
    let role: String
    let avatar: String?
    var darkMode: Bool?
    var fontSize: String?
}

struct AuthResponse: Codable {
    let accessToken: String
    let user: User

    enum CodingKeys: String, CodingKey {
        case accessToken = "access_token"
        case user
    }
}
