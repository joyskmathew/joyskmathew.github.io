# frozen_string_literal: true

# Merge optional Pages CMS `new_categories` and `new_tags` fields into
# standard `categories` and `tags` before Jekyll archives and templates run.
Jekyll::Hooks.register :site, :post_read do |site|
  docs = []
  docs.concat(site.posts.docs) if site.posts
  %w[flashcards quizzes].each do |col_name|
    col = site.collections[col_name]
    docs.concat(col.docs) if col
  end

  docs.each do |doc|
    merge_field = lambda do |target_key, extra_key|
      existing = Array(doc.data[target_key]).map { |v| v.to_s.strip }.reject(&:empty?)
      extras = Array(doc.data[extra_key]).map { |v| v.to_s.strip }.reject(&:empty?)
      next if extras.empty?

      seen = {}
      merged = []
      (existing + extras).each do |val|
        lc = val.downcase
        next if seen[lc]

        seen[lc] = true
        merged << val
      end
      doc.data[target_key] = merged
    end

    merge_field.call("categories", "new_categories")
    merge_field.call("tags", "new_tags")
  end
end
