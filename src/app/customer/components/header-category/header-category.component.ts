import { Component, OnInit } from '@angular/core';
import { GlobalService } from '../../services/global.service';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment.development';
@Component({
    selector: 'app-header-category',
    templateUrl: './header-category.component.html',
    styleUrls: ['./header-category.component.scss'],
    standalone: false
})
export class HeaderCategoryComponent implements OnInit {
  category: any;
  categoryList: any[] = []
  currentCategory: any;
  baseUrl=environment.apiUrl

  constructor(private service: GlobalService, private router: Router) { }

  ngOnInit(): void {
    this.service.getCategoryList().subscribe((res: any) => {
      this.categoryList = res['categorylst'].map((item: any) => {
        return {
          ...item,
          categoryImagePath: `${this.baseUrl}${item.iconPath}`
        }
      })
    })
  }

  checkedCategory(item: any) {
    this.service.category.next(item)
    this.currentCategory = item
    localStorage.setItem("category", item)
    this.router.navigateByUrl('/category')
  }
  
  ngAfterViewChecked(): void {
    this.service.category.subscribe((res:any)=>{
      this.currentCategory = res
      localStorage.setItem("category", res)
    })
  }


  getCategory(id:any){
    this.service.category.next(id)
    // this.router.navigateByUrl('/category')
    this.redirectToCategoty('/category')
  }

  redirectToCategoty(uri: string) {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() =>
    this.router.navigate([uri]));
  }
  
}
