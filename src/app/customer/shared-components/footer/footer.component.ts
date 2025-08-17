import { Component, OnInit, HostListener, Renderer2, ElementRef, Inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { GlobalService } from '../../services/global.service';
import { isPlatformBrowser } from '@angular/common';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.scss'],
    standalone: false
})
export class FooterComponent implements OnInit {

  categoryList: any[] = []
  private backToTopButton: HTMLElement | null = null;

  constructor(
    private router: Router,
    private service: GlobalService,
    private renderer: Renderer2,
    private elementRef: ElementRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  currentYear: Date = new Date();

  ngOnInit(): void {
    this.service.getCategoryList().subscribe((res: any) => {
      // console.log("the res of footer", res)
      this.categoryList = res.categorylst
    })

  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Get the back-to-top button element
      this.backToTopButton = this.elementRef.nativeElement.querySelector('.back-to-top');

      if (this.backToTopButton) {
        // Add click listener for smooth scroll to top
        this.renderer.listen(this.backToTopButton, 'click', (event) => {
          event.preventDefault();
          this.scrollToTop();
        });
      }
    }
  }

  // Listen for window scroll events
  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId) && this.backToTopButton) {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;

      if (scrollTop > 50) {
        this.renderer.setStyle(this.backToTopButton, 'display', 'block');
        this.renderer.setStyle(this.backToTopButton, 'opacity', '1');
      } else {
        this.renderer.setStyle(this.backToTopButton, 'opacity', '0');
        setTimeout(() => {
          if (this.backToTopButton) {
            this.renderer.setStyle(this.backToTopButton, 'display', 'none');
          }
        }, 300);
      }
    }
  }

  // Smooth scroll to top function
  private scrollToTop() {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }


  goToCategoryList(category: any) {
    localStorage.setItem("category", category)
    this.router.navigateByUrl("/category")
    this.service.category.next(category)
    document.getElementById("back-to-top")?.click()
  }
}
