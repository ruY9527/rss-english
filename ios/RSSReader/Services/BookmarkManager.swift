import Foundation

@MainActor
class BookmarkManager: ObservableObject {
    static let shared = BookmarkManager()
    @Published var bookmarkedIds: Set<Int> = []

    private init() {}

    func isBookmarked(_ articleId: Int) -> Bool {
        bookmarkedIds.contains(articleId)
    }

    func loadBookmarkStatus(for articleId: Int) async {
        do {
            let isBookmarked = try await APIService.shared.checkBookmark(articleId: articleId)
            if isBookmarked {
                bookmarkedIds.insert(articleId)
            } else {
                bookmarkedIds.remove(articleId)
            }
        } catch {
            // Silently fail - bookmark status is not critical
        }
    }

    func toggleBookmark(_ articleId: Int) async {
        let wasBookmarked = isBookmarked(articleId)

        // Optimistic update
        if wasBookmarked {
            bookmarkedIds.remove(articleId)
        } else {
            bookmarkedIds.insert(articleId)
        }

        do {
            if wasBookmarked {
                try await APIService.shared.removeBookmark(articleId: articleId)
            } else {
                let success = try await APIService.shared.addBookmark(articleId: articleId)
                if !success {
                    // Rollback on failure
                    bookmarkedIds.insert(articleId)
                }
            }
        } catch {
            // Rollback on error
            if wasBookmarked {
                bookmarkedIds.insert(articleId)
            } else {
                bookmarkedIds.remove(articleId)
            }
            print("Failed to toggle bookmark: \(error)")
        }
    }
}
