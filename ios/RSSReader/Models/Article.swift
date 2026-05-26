import Foundation

struct Article: Identifiable, Codable {
    let id: Int
    let title: String
    let content: String
    let coverImage: String?
    let author: String?
    let publishedAt: Date
    let source: Source

    enum CodingKeys: String, CodingKey {
        case id, title, content, author, source
        case coverImage = "cover_image"
        case publishedAt = "published_at"
    }

    static let dateFormatter: RelativeDateTimeFormatter = {
        let formatter = RelativeDateTimeFormatter()
        formatter.unitsStyle = .abbreviated
        return formatter
    }()

    var formattedDate: String {
        Self.dateFormatter.localizedString(for: publishedAt, relativeTo: Date())
    }

    var excerpt: String {
        let plainText = content.replacingOccurrences(of: "<[^>]+>", with: "", options: .regularExpression, range: nil)
        let trimmed = plainText.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.count > 150 {
            return String(trimmed.prefix(150)) + "..."
        }
        return trimmed
    }
}

struct Source: Codable {
    let title: String
    let category: String
}

struct ArticleResponse: Codable {
    let articles: [Article]
    let pagination: Pagination
}

struct Pagination: Codable {
    let page: Int
    let limit: Int
    let total: Int
    let totalPages: Int

    enum CodingKeys: String, CodingKey {
        case page, limit, total
        case totalPages = "totalPages"
    }
}
