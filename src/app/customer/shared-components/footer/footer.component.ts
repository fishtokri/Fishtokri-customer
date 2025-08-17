import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GlobalService } from '../../services/global.service';

declare var $: any;

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.scss'],
    standalone: false
})
export class FooterComponent implements OnInit {

  categoryList: any[] = []
  constructor(private router: Router, private service: GlobalService) {

  }

  currentYear: Date = new Date();

  ngOnInit(): void {
    this.service.getCategoryList().subscribe((res: any) => {
      // console.log("the res of footer", res)
      this.categoryList = res.categorylst
    })

  }

  ngAfterViewInit() {
    $(document).ready(function () {
      $(window).scroll(function (this: Window) {
        if ($(this).scrollTop() > 50) {
          $(".back-to-top").fadeIn();
        } else {
          $(".back-to-top").fadeOut();
        }
      });

      $(".back-to-top").click(function () {
        $("body,html").animate(
          {
            scrollTop: 0,
          },
          400
        );
        return false;
      });
    });
  }


  goToCategoryList(category: any) {
    localStorage.setItem("category", category)
    this.router.navigateByUrl("/category")
    this.service.category.next(category)
    document.getElementById("back-to-top")?.click()
  }
}
