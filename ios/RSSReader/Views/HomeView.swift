import SwiftUI

struct HomeView: View {
    @ObservedObject private var authService = AuthService.shared
    @State private var articles: [Article] = []
    @State private var featuredArticle: Article?
    @State private var selectedCategory: String? = nil
    @State private var isLoading = true
    @State private var selectedArticle: Article?
    @State private var showLogin = false

    let categories = ["All", "News", "Technology", "Business", "Science"]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 0) {
                    // Today Header
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Today")
                            .font(.system(size: 34, weight: .bold, design: .rounded))
                            .foregroundStyle(.primary)

                        Text(Date.now, format: .dateTime.month().day())
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 20)
                    .padding(.top, 20)
                    .padding(.bottom, 16)

                    // Category Filter
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 12) {
                            ForEach(categories, id: \.self) { category in
                                CategoryChip(
                                    title: category,
                                    isSelected: selectedCategory == (category == "All" ? nil : category.lowercased())
                                ) {
                                    withAnimation(.spring(response: 0.3)) {
                                        selectedCategory = category == "All" ? nil : category.lowercased()
                                    }
                                }
                            }
                        }
                        .padding(.horizontal, 20)
                    }
                    .padding(.bottom, 20)

                    // Featured Article
                    if let featured = featuredArticle {
                        FeaturedCard(article: featured)
                            .padding(.horizontal, 20)
                            .padding(.bottom, 24)
                            .onTapGesture {
                                selectedArticle = featured
                            }
                    }

                    // Articles Feed
                    LazyVStack(spacing: 16) {
                        ForEach(articles) { article in
                            ArticleRow(article: article)
                                .onTapGesture {
                                    selectedArticle = article
                                }
                        }
                    }
                    .padding(.horizontal, 20)
                    .padding(.bottom, 20)
                }
            }
            .background(Color(.systemGroupedBackground))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    if authService.isAuthenticated {
                        HStack {
                            Circle()
                                .fill(Color.accentColor)
                                .frame(width: 32, height: 32)
                                .overlay(
                                    Text(authService.user?.name.prefix(1).uppercased() ?? "U")
                                        .font(.caption.weight(.bold))
                                        .foregroundStyle(.white)
                                )
                            Button("Sign Out") {
                                authService.logout()
                            }
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        }
                    } else {
                        Button {
                            showLogin = true
                        } label: {
                            Label("Sign In", systemImage: "person.circle")
                        }
                    }
                }
            }
            .refreshable {
                await loadArticles()
            }
            .overlay {
                if isLoading {
                    ProgressView()
                        .scaleEffect(1.5)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .background(Color(.systemGroupedBackground))
                }
            }
        }
        .sheet(item: $selectedArticle) { article in
            ArticleDetailView(article: article)
        }
        .sheet(isPresented: $showLogin) {
            LoginView()
        }
        .task {
            await loadArticles()
        }
    }

    private func loadArticles() async {
        isLoading = true
        do {
            let response = try await APIService.shared.fetchArticles(category: selectedCategory)
            articles = response.articles
            featuredArticle = articles.first
        } catch {
            print("Failed to load articles: \(error)")
        }
        isLoading = false
    }
}

// MARK: - Category Chip
struct CategoryChip: View {
    let title: String
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.subheadline.weight(.medium))
                .foregroundStyle(isSelected ? .white : .primary)
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .background(
                    Capsule()
                        .fill(isSelected ? Color.accentColor : Color(.tertiarySystemFill))
                )
        }
    }
}

// MARK: - Featured Card
struct FeaturedCard: View {
    let article: Article

    var body: some View {
        ZStack(alignment: .bottomLeading) {
            // Background Image
            if let imageURL = article.coverImage, let url = URL(string: imageURL) {
                AsyncImage(url: url) { phase in
                    switch phase {
                    case .success(let image):
                        image
                            .resizable()
                            .aspectRatio(contentMode: .fill)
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
                .frame(height: 280)
                .clipShape(RoundedRectangle(cornerRadius: 20))
            } else {
                RoundedRectangle(cornerRadius: 20)
                    .fill(
                        LinearGradient(
                            colors: [.blue.opacity(0.6), .purple.opacity(0.6)],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(height: 280)
            }

            // Gradient Overlay
            LinearGradient(
                colors: [.clear, .black.opacity(0.7)],
                startPoint: .top,
                endPoint: .bottom
            )
            .clipShape(RoundedRectangle(cornerRadius: 20))

            // Content
            VStack(alignment: .leading, spacing: 8) {
                Text(article.source.category.uppercased())
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.white.opacity(0.8))
                    .padding(.horizontal, 10)
                    .padding(.vertical, 4)
                    .background(Color.white.opacity(0.2))
                    .clipShape(Capsule())

                Text(article.title)
                    .font(.title2.weight(.bold))
                    .foregroundStyle(.white)
                    .lineLimit(2)

                HStack(spacing: 8) {
                    Text(article.source.title)
                        .font(.subheadline.weight(.medium))
                        .foregroundStyle(.white.opacity(0.9))

                    Text("·")
                        .foregroundStyle(.white.opacity(0.5))

                    Text(article.formattedDate)
                        .font(.subheadline)
                        .foregroundStyle(.white.opacity(0.7))
                }
            }
            .padding(20)
        }
        .frame(height: 280)
        .shadow(color: .black.opacity(0.2), radius: 10, x: 0, y: 5)
    }
}

// MARK: - Article Row
struct ArticleRow: View {
    let article: Article

    var body: some View {
        HStack(spacing: 16) {
            // Text Content
            VStack(alignment: .leading, spacing: 8) {
                Text(article.source.title)
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.accent)

                Text(article.title)
                    .font(.headline)
                    .foregroundStyle(.primary)
                    .lineLimit(2)

                Text(article.excerpt)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .lineLimit(2)

                HStack(spacing: 8) {
                    if let author = article.author {
                        Text(author)
                            .font(.caption)
                            .foregroundStyle(.tertiary)
                    }

                    Text(article.formattedDate)
                        .font(.caption)
                        .foregroundStyle(.tertiary)
                }
            }

            Spacer()

            // Thumbnail
            if let imageURL = article.coverImage, let url = URL(string: imageURL) {
                AsyncImage(url: url) { phase in
                    switch phase {
                    case .success(let image):
                        image
                            .resizable()
                            .aspectRatio(contentMode: .fill)
                    case .failure:
                        RoundedRectangle(cornerRadius: 12)
                            .fill(Color(.tertiarySystemFill))
                    case .empty:
                        RoundedRectangle(cornerRadius: 12)
                            .fill(Color(.tertiarySystemFill))
                            .overlay(ProgressView())
                    @unknown default:
                        EmptyView()
                    }
                }
                .frame(width: 100, height: 100)
                .clipShape(RoundedRectangle(cornerRadius: 12))
            }
        }
        .padding(16)
        .background(Color(.secondarySystemGroupedBackground))
        .clipShape(RoundedRectangle(cornerRadius: 16))
        .shadow(color: .black.opacity(0.05), radius: 5, x: 0, y: 2)
    }
}

#Preview {
    HomeView()
}
