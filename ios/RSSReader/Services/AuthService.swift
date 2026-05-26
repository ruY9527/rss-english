import Foundation

@MainActor
class AuthService: ObservableObject {
    static let shared = AuthService()

    @Published var user: User?
    @Published var isAuthenticated: Bool = false

    private let tokenKey = "auth_token"
    private let userKey = "auth_user"

    private init() {
        loadStoredAuth()
    }

    var token: String? {
        get { UserDefaults.standard.string(forKey: tokenKey) }
        set {
            UserDefaults.standard.set(newValue, forKey: tokenKey)
        }
    }

    private func loadStoredAuth() {
        if let token = token,
           let userData = UserDefaults.standard.data(forKey: userKey),
           let user = try? JSONDecoder().decode(User.self, from: userData) {
            self.user = user
            self.isAuthenticated = true
        }
    }

    func login(email: String, password: String) async throws {
        let response = try await APIService.shared.login(email: email, password: password)
        self.token = response.accessToken
        self.user = response.user
        self.isAuthenticated = true

        if let userData = try? JSONEncoder().encode(response.user) {
            UserDefaults.standard.set(userData, forKey: userKey)
        }
    }

    func register(email: String, password: String, name: String) async throws {
        let response = try await APIService.shared.register(email: email, password: password, name: name)
        self.token = response.accessToken
        self.user = response.user
        self.isAuthenticated = true

        if let userData = try? JSONEncoder().encode(response.user) {
            UserDefaults.standard.set(userData, forKey: userKey)
        }
    }

    func logout() {
        self.token = nil
        self.user = nil
        self.isAuthenticated = false
        UserDefaults.standard.removeObject(forKey: tokenKey)
        UserDefaults.standard.removeObject(forKey: userKey)
    }

    func updateProfile(name: String?, avatar: String?, darkMode: Bool?, fontSize: String?) async throws {
        guard let token = token else { return }
        let updatedUser = try await APIService.shared.updateProfile(
            token: token,
            name: name,
            avatar: avatar,
            darkMode: darkMode,
            fontSize: fontSize
        )
        self.user = updatedUser
        if let userData = try? JSONEncoder().encode(updatedUser) {
            UserDefaults.standard.set(userData, forKey: userKey)
        }
    }
}
