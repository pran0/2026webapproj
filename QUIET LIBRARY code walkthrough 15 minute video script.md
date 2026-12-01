# QUIET LIBRARY code walkthrough: 15 minute video script

*Spoken script at about 150 words per minute. Text in \[square brackets\] is an on-screen cue, not something to say out loud.*

## 1. Introduction (0:00 to 1:00)

&#91;Show the finished website homepage\]

Hi everyone. In this video I'm going to walk you through how my website works. It's called QUIET LIBRARY, and it's an imaginary bookshop in Glasgow.

The site has three pages. A home page, a gift card calculator, and a book search that uses real data from Open Library.

I built it with three languages. HTML, which is the structure of the page. CSS, which is how it looks. And JavaScript, which is how it behaves, so things happen when you click or type.

I'll go through the files one at a time. First the HTML, then the CSS, then the three JavaScript files: nav dot js, giftcard dot js and books dot js. I'll point out the main function names as we go, and I'll keep it simple.

## 2. How the project is organised (1:00 to 2:00)

&#91;Show the folder structure in your editor\]

Here's the project folder. There are three HTML files: index, giftcard and books. Each one is a page you can visit.

There's one CSS file called style dot css, in the css folder. All three pages share it, which keeps the design consistent.

And there are three JavaScript files in the js folder. nav dot js is loaded on every page. giftcard dot js is only loaded on the gift card page. books dot js is only loaded on the book search page.

That's a good habit. A page only loads the code it actually needs.

Inside each JavaScript file, you'll see the code is wrapped in something called an IIFE. That's the bracket and function at the very top, and the pair of brackets at the bottom. It just means the code runs straight away, and its variables stay private so they can't clash with anything else. You'll also see the words "use strict", which makes JavaScript tell me off if I make a sloppy mistake.

## 3. The HTML (2:00 to 3:30)

&#91;Show index.html\]

Let's start with the HTML. Every page has the same skeleton.

At the top, in the head, I set the language to British English, add a title, and add a short description for search engines. I also load two Google Fonts: Literata for headings and Work Sans for body text. Then I link my stylesheet.

In the body there are three main parts. A header, a main section, and a footer.

The header holds the brand name and the navigation menu. The navigation is a list of links inside a nav element. On the page you're currently on, I add aria-current equals page. That tells screen readers which page you're on, and I also use it in the CSS to underline the current link.

&#91;Show giftcard.html form\]

The main section is different on every page. On the gift card page it holds a form. Each input has a label, and a hint, and an empty paragraph for an error message. JavaScript fills that paragraph in if something is wrong.

You'll also notice the word hidden on some elements, like the results box. That keeps it out of sight until JavaScript decides to show it.

This is all about accessibility too. Labels, roles, and aria attributes help people using screen readers.

## 4. The CSS (3:30 to 5:30)

&#91;Show style.css\]

Now the CSS. The design is inspired by the Yeezy website. It's very minimal. Small text, lots of white space, black and white only.

At the top I define CSS variables inside root. Things like the background colour, the ink colour, a muted grey, and a line colour. There are also two font variables. If I want to change a colour later, I only change it in one place.

The next rule uses a star, which means every element. It removes rounded corners and shadows everywhere. That's what gives the site its flat look.

The body rule sets a small font size, wide letter spacing, and uppercase text. Headings override that, so they stay in normal case.

The main element has a maximum width of a thousand pixels, centred, with lots of padding. That's the white space.

The header is set to sticky, so it stays at the top while you scroll.

The buttons are solid black, and on hover they flip to white with a black border. The outline button does the opposite.

I use Flexbox for the navigation and the search bar, and CSS Grid for the home page features and the book details.

There's one more thing. The only colour on the whole site is red, and it's only used for error messages. That way, when you see red, you know something needs fixing.

Finally, at the bottom there's a media query for screens under 800 pixels wide. On phones, the two feature columns stack into one, and the menu button appears.

## 5. nav.js: the mobile menu (5:30 to 7:00)

&#91;Show nav.js\]

Let's look at the first JavaScript file, nav dot js. It runs the mobile menu.

It starts by finding two elements on the page using document dot getElementById. One is the menu button, called nav-toggle. The other is the navigation itself, called site-nav. If either is missing, it just stops with a return, so it never crashes.

The main function is called syncToViewport. Its job is to decide whether the menu should be hidden or shown.

Here's how. It asks the browser, is the Menu button visible right now? That uses window dot getComputedStyle. If the button is visible, we're on a small screen. If the button is hidden, we're on a big screen.

Then it sets nav dot hidden. On a small screen, the menu is hidden unless the button says aria-expanded equals true. On a big screen, the menu is always shown.

There are two events. When you click the button, the code flips aria-expanded between true and false, then calls syncToViewport again. And when you resize the window, it calls syncToViewport, so the menu fixes itself if you rotate your phone or stretch the window.

It also runs once at the start, so the menu begins in the right state.

The nice thing is the CSS decides what counts as small. The JavaScript just checks the result.

## 6. giftcard.js: the calculator (7:00 to 11:00)

&#91;Show giftcard.js, scrolling to the top\]

Now the gift card calculator. This one does the most maths, so let's take it slowly.

First, the constants. VAT\_RATE is 0.10, which is ten percent. POST\_FEE is three pounds, for physical cards. GIFT\_BOX\_FEE is two pounds fifty. Then the minimum and maximum card value, five and two hundred, and the minimum and maximum quantity, one and twenty. Putting these at the top means I can change a rule without hunting through the code.

Next, the code grabs all the form elements it needs and stores them in variables.

&#91;Highlight the small helper functions\]

Then there are three small helper functions.

The first is money. It takes a number and turns it into a pound amount with exactly two decimal places. So five becomes five pounds, zero zero. It uses toFixed two.

The second is round2. It rounds a number to the nearest penny. Computers sometimes make tiny errors with decimals, so this keeps the maths clean.

The third is setError. You give it a field name and a message. It finds the matching error paragraph, writes the message in, and turns the red border on or off. It also sets aria-invalid so screen readers know the field has a problem. If the message is empty, it clears the error.

&#91;Scroll to validate\]

The big function is validate. Its job is to check the form before we calculate anything.

It reads the value, the quantity and the delivery choice. Then it checks each one.

For the card value, it checks that it's a real number, that it's between five and two hundred, and that it has no more than two decimal places.

For the quantity, it checks it's a number, that it's a whole number, and that it's between one and twenty.

For delivery, it checks that one of the two radio buttons is picked.

And there's one extra rule. A gift box only works with physical cards. So if someone ticks the box but picks e-gift, they get an error.

Every time a check fails, it calls setError and adds one to an error counter. At the end, if the counter is above zero, it shows a message at the top saying how many problems there are, and it returns null. Otherwise it hides the message and returns a clean object with the value, quantity, delivery and gift box choice.

That means the rest of the code can trust the data.

&#91;Scroll to calculate\]

Next is calculate. This is where the maths happens.

The gross price is the value times the quantity. That's the price including VAT.

The VAT is worked out using the rate divided by one plus the rate. Because the card prices already include VAT, we can't just take ten percent. For example, a one hundred ten pound order contains ten pounds of VAT, not eleven. So the formula is gross times point one, divided by one point one.

The net price, before VAT, is the gross minus the VAT.

Then it adds the postage if the card is physical, and the gift box if it's both physical and ticked. The total is the gross plus postage plus box. Every step goes through round2, and it returns all the numbers in one object.

&#91;Scroll to show\]

The show function takes those numbers and puts them on the page. It writes a summary sentence like two times fifty pounds, physical cards. Then it fills in each row using money. It only shows the gift box row if there's a box fee. And finally it un-hides the result section.

&#91;Scroll to bottom\]

At the bottom, it all connects together. When the form is submitted, we stop the page from reloading with preventDefault. Then we call validate. If it returns null, we stop. If not, we call calculate, then show.

There are also two small input listeners. As soon as you start fixing a field, its error disappears.

So the flow is: submit, validate, calculate, show.

## 7. books.js: the book search (11:00 to 14:00)

&#91;Show books.js\]

Now the book search. This one talks to the internet, so it's a bit different.

At the top there are two constants. API is the web address of the Open Library search. FIELDS is the list of details we want back, like the title, authors, year, cover and whether there's an ebook. Asking only for what we need keeps the response small.

Then we grab the page elements, including the form, the input, the filters and the results list.

There's also a variable called currentBooks. It stores the ten books we get back. That's important, because it lets the filters work without asking the internet again.

&#91;Show availability and setStatus\]

Two small helper functions come first.

The first is availability. Open Library gives codes like public or borrowable. This function uses a switch statement to turn those codes into friendly text, like free to read online, or can be borrowed digitally. If it doesn't recognise the code, it says no digital copy available.

The second is setStatus. It shows a message under the search box, and it can turn on the red error style. Keeping all messages in one function keeps things tidy.

&#91;Show buildBook\]

The function buildBook makes one book on the page. You give it the book data and a number, and it builds the HTML using JavaScript.

It creates a list item, then a button with the title on it, which is what you click. Then it creates a hidden panel for the details. If the book has a cover, it makes an image using the cover ID. If not, it shows a grey box saying no cover available.

Inside buildBook there's a small helper called line. It makes a paragraph with a bold label and some text. I use it for the authors, the first published year, and the availability. If the data is missing, it says unknown.

Then it adds a link to view the book on Open Library. That link opens in a new tab and uses noopener noreferrer, which is a safety setting.

Finally, it adds a click listener to the title button. Clicking flips aria-expanded and shows or hides the panel. The plus and minus signs come from the CSS.

Notice I'm using textContent and createElement, not pasting in raw HTML. That's safer, because it stops any strange text from the internet being treated as code.

&#91;Show render\]

The function render is what filters and displays the books. It reads the filter boxes, then uses the array method filter on currentBooks. A book is removed if the cover filter is on and it has no cover, or if its year is outside the from and to range.

Then it clears the list, and loops through the books that passed, calling buildBook for each. Last, it updates the status message, saying how many books are showing, or telling you to widen your filters if nothing matches.

&#91;Show submit handler\]

The search itself starts in the submit handler. First it trims the text. If it's empty, or over one hundred characters, it shows an error and stops.

If it's fine, it disables the button, clears the old results, and says searching.

Then it builds the web address, using encodeURIComponent so special characters are safe, and asks for only ten results. It calls fetch, which sends the request.

Fetch uses a chain of steps called a promise. The first then checks if the response is okay, because fetch doesn't treat errors like a page not found as failures by itself. If it's not okay, we throw an error. If it is, we turn the response into JSON.

The second then saves the first ten books into currentBooks. If there are none, it tells you to check the spelling. Otherwise, it shows the filters and calls render.

The catch step runs if anything goes wrong, like no internet, and shows a friendly error.

And finally runs every time. It waits one second, then turns the search button back on. That stops people clicking search again and again.

At the very bottom, three listeners connect the filters to render, so changing a filter updates instantly.

## 8. Wrap up (14:00 to 15:00)

&#91;Show the finished website again\]

Let's pull it together.

HTML gives each page its structure. CSS gives it one minimal, consistent look. And JavaScript makes it work.

nav dot js controls the mobile menu with one function, syncToViewport.

giftcard dot js follows four steps: validate, calculate, show, and a submit listener ties it together.

books dot js fetches data from Open Library, then uses buildBook and render to display it, and the filters never need another request.

I also tried to build in good habits. Clear error messages, accessible labels, input checks, and safe ways of adding text to the page.

If I had more time, I would add a basket for the gift cards and let people save their favourite books.

Thanks for watching, and I hope that made the code a bit easier to understand.

&#91;End\]
