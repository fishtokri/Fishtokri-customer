import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import jspdf from 'jspdf';
import html2canvas from 'html2canvas';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
@Component({
    selector: 'app-invoice',
    templateUrl: './invoice.component.html',
    styleUrls: ['./invoice.component.scss'],
    standalone: false
})
export class InvoiceComponent implements OnInit {
  invoiceData: any;

  constructor(private toastr: ToastrService, private router: Router) {

  }

  ngOnInit(): void {
    this.invoiceData = history.state
    if (this.invoiceData) {
      setTimeout(() => {
        this.makePDF()
        this.toastr.success("Invoice generated successfully")
        this.routeHomePage()
      }, 5000)

    } else {
      this.toastr.error("Invoice not generated, please try later")
    }


  }


  routeHomePage() {
    setTimeout(() => {
      this.toastr.warning("Redirect to home!")
      this.router.navigateByUrl("/")
    }, 7000)
  }


  makePDF() {

    var data: any = document.getElementById('invoicecontainer');
    html2canvas(data).then(canvas => {
      var imgWidth = 208;
      var pageHeight = 295;
      var imgHeight = canvas.height * imgWidth / canvas.width;
      var heightLeft = imgHeight;

      const contentDataURL = canvas.toDataURL('image/png')
      let pdf = new jspdf('p', 'mm', 'a4'); // A4 size page of PDF
      var position = 0;
      pdf.addImage(contentDataURL, 'PNG', 0, position, imgWidth, imgHeight)
      pdf.save('fishtokriinvoice.pdf'); // Generated PDF
    });
  }



}
