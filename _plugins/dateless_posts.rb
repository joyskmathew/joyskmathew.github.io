# frozen_string_literal: true

# Allow dateless Markdown filenames in _posts/ (e.g. _posts/my-blog-title.md from Pages CMS)
# using YAML frontmatter `date:` (with fallback to file mtime).
module Jekyll
  class PostReader
    def read_posts(dir)
      read_publishable(dir, "_posts", Document::DATELESS_FILENAME_MATCHER)
    end
  end
end
