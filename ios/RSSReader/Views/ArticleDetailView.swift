import SwiftUI

struct ArticleDetailView: View {
    let article: Article
    @Environment(\.dismiss) private var dismiss
    @ObservedObject private var bookmarkManager = BookmarkManager.shared
    @State private var isDarkMode = false
    @State private var fontSize: CGFloat = 17

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 0) {
                    // Cover Image with Parallax
                    if let imageURL = article.coverImage, let url = URL(string: imageURL) {
                        GeometryReader { geometry in
                            let offset = geometry.frame(in: .global).minY
                            AsyncImage(url: url) { phase in
                                switch phase {
                                case .success(let image):
                                    image
                                        .resizable()
                                        .aspectRatio(contentMode: .fill)
                                        .frame(width: geometry.size.width, height: max(300, 300 + offset))
                                        .offset(y: min(0, -offset))
                                case .failure:
                                    Rectangle()
                                        .fill(Color(.tertiarySystemFill))
                                case .empty:
                                    Rectangle()
                                        .fill(Color(.tertiarySystemFill))
                                        .overlay(ProgressView())
                                @unknown default:
                                    EmptyView()
                                }
                            }
                        }
                        .frame(height: 300)
                    }

                    // Article Content
                    VStack(alignment: .leading, spacing: 24) {
                        // Category Badge
                        Text(article.source.category.uppercased())
                            .font(.caption.weight(.bold))
                            .foregroundStyle(.white)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(Color.accentColor)
                            .clipShape(Capsule())

                        // Title
                        Text(article.title)
                            .font(.system(size: 32, weight: .bold, design: .serif))
                            .foregroundStyle(.primary)
                            .lineSpacing(1.2)

                        // Meta Information
                        HStack(spacing: 12) {
                            Text(article.source.title)
                                .font(.subheadline.weight(.semibold))
                                .foregroundStyle(.accent)

                            Text("·")
                                .foregroundStyle(.tertiary)

                            Text(article.formattedDate)
                                .font(.subheadline)
                                .foregroundStyle(.secondary)

                            if let author = article.author {
                                Text("·")
                                    .foregroundStyle(.tertiary)

                                Text(author)
                                    .font(.subheadline)
                                    .foregroundStyle(.secondary)
                            }
                        }

                        Divider()
                            .padding(.vertical, 8)

                        // Article Body
                        Text(article.content)
                            .font(.system(size: fontSize, design: .serif))
                            .foregroundStyle(.primary)
                            .lineSpacing(1.6)
                            .multilineTextAlignment(.leading)

                        // Bottom Spacing
                        Spacer(minLength: 60)
                    }
                    .padding(24)
                }
            }
            .background(isDarkMode ? Color.black : Color(.systemBackground))
            .preferredColorScheme(isDarkMode ? .dark : nil)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    Button {
                        dismiss()
                    } label: {
                        Image(systemName: "xmark.circle.fill")
                            .font(.title3)
                            .foregroundStyle(.secondary)
                    }
                }

                ToolbarItem(placement: .navigationBarTrailing) {
                    HStack(spacing: 16) {
                        // Dark Mode Toggle
                        Button {
                            withAnimation(.easeInOut(duration: 0.3)) {
                                isDarkMode.toggle()
                            }
                        } label: {
                            Image(systemName: isDarkMode ? "sun.max.fill" : "moon.fill")
                                .font(.body)
                                .foregroundStyle(.secondary)
                        }

                        // Font Size Controls
                        HStack(spacing: 8) {
                            Button {
                                withAnimation {
                                    fontSize = max(14, fontSize - 1)
                                }
                            } label: {
                                Text("A")
                                    .font(.caption.weight(.bold))
                                    .foregroundStyle(.secondary)
                            }

                            Button {
                                withAnimation {
                                    fontSize = min(24, fontSize + 1)
                                }
                            } label: {
                                Text("A")
                                    .font(.title3.weight(.bold))
                                    .foregroundStyle(.secondary)
                            }
                        }

                        // Bookmark Button
                        Button {
                            Task {
                                await bookmarkManager.toggleBookmark(article.id)
                            }
                        } label: {
                            Image(systemName: bookmarkManager.isBookmarked(article.id) ? "bookmark.fill" : "bookmark")
                                .font(.body)
                                .foregroundStyle(bookmarkManager.isBookmarked(article.id) ? .yellow : .secondary)
                        }
                    }
                }
            }
            .toolbarBackground(isDarkMode ? .black : .visible, for: .navigationBar)
        }
        .task {
            await bookmarkManager.loadBookmarkStatus(for: article.id)
        }
    }
}

#Preview {
    ArticleDetailView(article: Article(
        id: 1,
        title: "The Future of Artificial Intelligence in Modern Society",
        content: "Artificial intelligence continues to reshape our world in unprecedented ways. From healthcare to transportation, AI technologies are becoming integral parts of our daily lives. This article explores the latest developments and their implications for society.",
        coverImage: nil,
        author: "John Doe",
        publishedAt: Date(),
        source: Source(title: "TechCrunch", category: "technology")
    ))
}
