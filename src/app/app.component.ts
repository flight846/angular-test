import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CardComponent } from './card/card.component';
import { IPosts } from './types/Posts';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CardComponent, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'my-angular-app';

  private readonly API_URL = 'https://jsonplaceholder.typicode.com/posts';
  private readonly DISPLAY_LIMIT = 30;

  posts: IPosts[] = [];
  loading = false;
  errorMsg = '';
  showFilterPanel = true;
  filterTitle = '';
  onlyPublished = false;

  // total number of posts fetched from API
  get totalPosts(): number {
    return this.posts.length;
  }

// ✅ render: limited to 30 AFTER filtering (requirement #4 still applies)
  get displayedPosts(): IPosts[] {
    return this.filteredPosts.slice(0, this.DISPLAY_LIMIT);
  }

    // ✅ Part 3.2 + 3.3: filter client-side by title + published
  get filteredPosts(): IPosts[] {
    const q = this.filterTitle.trim().toLowerCase();

    return this.posts.filter((p) => {
      const matchesTitle = q === '' || p.title.toLowerCase().includes(q);
      const matchesPublished = !this.onlyPublished || p.isPublished === true;
      return matchesTitle && matchesPublished;
    });
  }

  async ngOnInit(): Promise<void> {
    this.loading = true;
    this.errorMsg = '';

    try {
      const res = await fetch(this.API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      console.log('Fetched posts:', data);

      // Support either array response OR wrapped response
      const raw = Array.isArray(data) ? data : (data?.posts ?? data?.data ?? []);

      // Map defensively in case API uses body instead of description
      this.posts = (raw as any[]).map((p, idx) => ({
        id: Number(p.id ?? idx),
        title: String(p.title ?? ''),
        body: String(p.body ?? ''),
      })) as IPosts[];
    } catch (err) {
      console.error('Fetch error:', err);
      this.errorMsg = 'Failed to load posts. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  // ✅ Part 3.4: "Showing x out of x posts"
  get showingCount(): number {
    return this.displayedPosts.length;
  }

  get filteredCount(): number {
    return this.filteredPosts.length;
  }


  trackById(_: number, item: IPosts): number {
    return item.id;
  }
}
