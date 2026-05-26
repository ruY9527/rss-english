import Foundation

enum APIError: Error {
    case invalidURL
    case invalidResponse(statusCode: Int)
    case decodingError(Error)

    var localizedDescription: String {
        switch self {
        case .invalidURL:
            return "Invalid URL"
        case .invalidResponse(let statusCode):
            return "Server error: \(statusCode)"
        case .decodingError(let error):
            return "Data error: \(error.localizedDescription)"
        }
    }
}

class APIService {
    static let shared = APIService()
    private let baseURL = "http://localhost:7789/api"

    private init() {}

    private var authToken: String? {
        AuthService.shared.token
    }

    private func createRequest(url: URL, method: String = "GET") -> URLRequest {
        var request = URLRequest(url: url)
        request.httpMethod = method
        if let token = authToken {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        return request
    }

    private func validateResponse(_ response: URLResponse) throws {
        guard let httpResponse = response as? HTTPURLResponse else {
            throw APIError.invalidResponse(statusCode: 0)
        }
        guard (200...299).contains(httpResponse.statusCode) else {
            throw APIError.invalidResponse(statusCode: httpResponse.statusCode)
        }
    }

    // MARK: - Auth

    func login(email: String, password: String) async throws -> AuthResponse {
        guard let url = URL(string: "\(baseURL)/auth/login") else {
            throw APIError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(["email": email, "password": password])

        let (data, response) = try await URLSession.shared.data(for: request)
        try validateResponse(response)

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        return try decoder.decode(AuthResponse.self, from: data)
    }

    func register(email: String, password: String, name: String) async throws -> AuthResponse {
        guard let url = URL(string: "\(baseURL)/auth/register") else {
            throw APIError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(["email": email, "password": password, "name": name])

        let (data, response) = try await URLSession.shared.data(for: request)
        try validateResponse(response)

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        return try decoder.decode(AuthResponse.self, from: data)
    }

    func updateProfile(token: String, name: String?, avatar: String?, darkMode: Bool?, fontSize: String?) async throws -> User {
        guard let url = URL(string: "\(baseURL)/auth/profile") else {
            throw APIError.invalidURL
        }

        var request = createRequest(url: url, method: "PUT")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        var body: [String: Any] = [:]
        if let name = name { body["name"] = name }
        if let avatar = avatar { body["avatar"] = avatar }
        if let darkMode = darkMode { body["darkMode"] = darkMode }
        if let fontSize = fontSize { body["fontSize"] = fontSize }
        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        let (data, response) = try await URLSession.shared.data(for: request)
        try validateResponse(response)

        return try JSONDecoder().decode(User.self, from: data)
    }

    // MARK: - Articles

    func fetchArticles(page: Int = 1, category: String? = nil) async throws -> ArticleResponse {
        let urlString: String
        if let category = category {
            urlString = "\(baseURL)/articles/category/\(category)?page=\(page)&limit=20"
        } else {
            urlString = "\(baseURL)/articles?page=\(page)&limit=20"
        }

        guard let url = URL(string: urlString) else {
            throw APIError.invalidURL
        }

        let request = createRequest(url: url)
        let (data, response) = try await URLSession.shared.data(for: request)
        try validateResponse(response)

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        do {
            return try decoder.decode(ArticleResponse.self, from: data)
        } catch {
            throw APIError.decodingError(error)
        }
    }

    func fetchRecentArticles() async throws -> [Article] {
        guard let url = URL(string: "\(baseURL)/articles/recent?limit=10") else {
            throw APIError.invalidURL
        }

        let request = createRequest(url: url)
        let (data, response) = try await URLSession.shared.data(for: request)
        try validateResponse(response)

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        do {
            return try decoder.decode([Article].self, from: data)
        } catch {
            throw APIError.decodingError(error)
        }
    }

    // MARK: - Bookmarks

    func checkBookmark(articleId: Int) async throws -> Bool {
        guard let url = URL(string: "\(baseURL)/bookmarks/check/\(articleId)") else {
            throw APIError.invalidURL
        }

        let request = createRequest(url: url)
        let (data, response) = try await URLSession.shared.data(for: request)
        try validateResponse(response)

        do {
            return try JSONDecoder().decode(Bool.self, from: data)
        } catch {
            throw APIError.decodingError(error)
        }
    }

    func addBookmark(articleId: Int) async throws -> Bool {
        guard let url = URL(string: "\(baseURL)/bookmarks/\(articleId)") else {
            throw APIError.invalidURL
        }

        let request = createRequest(url: url, method: "POST")
        let (_, response) = try await URLSession.shared.data(for: request)
        try validateResponse(response)
        return true
    }

    func removeBookmark(articleId: Int) async throws {
        guard let url = URL(string: "\(baseURL)/bookmarks/\(articleId)") else {
            throw APIError.invalidURL
        }

        let request = createRequest(url: url, method: "DELETE")
        let (_, response) = try await URLSession.shared.data(for: request)
        try validateResponse(response)
    }
}
