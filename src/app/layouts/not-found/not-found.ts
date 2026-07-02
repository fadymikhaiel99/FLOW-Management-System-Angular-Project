import { Component } from '@angular/core';
import { Navbar } from '../navbar/navbar';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [Navbar, RouterOutlet],
  templateUrl: './not-found.html',
  styleUrl: './not-found.css',
})
export class NotFound {}
