/**
 * DATA: more exam questions.
 *
 * Every course has twice as many questions as one exam uses (16 for an exam of 8,
 * 10 for an exam of 5). That is why a second attempt can have only new questions.
 *
 * Most questions describe a situation from work, so remembering a definition is not enough.
 */
window.ReSkill = window.ReSkill || {};

(function (app) {
  'use strict';

  /**
   * Creates a question. The correct answer is written first, because the app
   * shuffles the options anyway. lesson is the index of the lesson that explains it.
   */
  const q = (lesson, question, options, explanation) => ({ question, options, lesson, correct: 0, explanation });

  const bank = {
    'digital-basics': [
      q(0, 'You deleted a paragraph by accident a second ago. What is the fastest fix?', ['Ctrl + Z', 'Type it again', 'Ctrl + S', 'Restart the computer'], 'Ctrl + Z undoes the last step.'),
      q(1, 'You wrote “I am sending my CV in the attachment”. What do you check before you click Send?', ['Whether the file is really attached', 'Whether the text is in capital letters', 'Whether the email is long enough', 'Whether the subject is empty'], 'A missing attachment is one of the most common mistakes in work email.'),
      q(2, 'You are writing a long answer in an online form. How do you avoid losing it?', ['Write it in a document first, then paste it', 'Type faster', 'Press Back from time to time', 'Leave the field empty'], 'If the page closes, the text is still in your document.'),
      q(2, 'Which password is the safest?', ['A long sentence only you know, used for one account', 'Your birthday', 'The same password everywhere', 'password1'], 'Length and using it in only one place matter the most.'),
      q(3, 'An ad offers 5,000 KM for two hours of work a week and wants an answer today. What are the warning signs?', ['Very high pay and pressure to decide', 'The short text', 'The number of hours', 'There are none'], 'Unrealistic pay and hurry are typical of fake ads.'),
      q(4, 'A customer must read a document but may not change it. Which access do you give?', ['Viewer', 'Editor', 'Owner', 'Your password'], 'Give the lowest level of access that is enough for the task.'),
      q(4, 'A colleague deleted half of a shared document yesterday. What do you do first?', ['Restore an older version from the history', 'Write everything again', 'Create a file called “final2”', 'Remove the colleague’s access'], 'Shared documents keep earlier versions.'),
      q(4, 'You have a question about one sentence in a shared document. Where do you write it?', ['In a comment', 'In the middle of the text', 'In the file name', 'In a new copy'], 'A comment is linked to the sentence and does not change the text.'),
      q(5, 'What is missing from this invitation? “Meeting about stock on Tuesday, link in the invitation.”', ['The time', 'The topic', 'The place', 'The day'], 'An invitation needs a start and an end time.'),
      q(5, 'What do you do before you share your screen in a call?', ['Close private tabs and messages', 'Turn off the light', 'Unmute everyone', 'Delete your files'], 'Everyone sees what is open, including new messages.'),
      q(6, 'The printer does not work for you, but it works for a colleague. What does that tell you?', ['The problem is probably on your computer', 'The printer is broken', 'There is no electricity', 'The paper is wrong'], 'If it works for others, the printer itself is fine.'),
      q(6, 'Someone from “IT support” asks for your password by phone. What do you do?', ['Refuse and report it', 'Give it, because they are from IT', 'Send it by email', 'Give them half of it'], 'Real support staff do not need your password.')
    ],

    'web-basics': [
      q(0, 'How many main h1 headings should a page have?', ['One', 'One per paragraph', 'Six', 'None'], 'The h1 is the title of the whole page.'),
      q(1, 'The rule “h1 { color: red }” works, but “title { color: red }” does nothing to an element with class="title". Why?', ['The dot before the class name is missing', 'Red is not allowed', 'CSS cannot change headings', 'The class must be in capital letters'], 'A class selector starts with a dot: .title'),
      q(2, 'You need equal space between the items in a flex menu. Which property do you use?', ['gap', 'color', 'font-size', 'alt'], 'gap creates space between items without separate margins.'),
      q(3, 'An image runs off the screen on a phone. Which rule fixes it?', ['img { max-width: 100%; }', 'img { width: 900px; }', 'img { color: blue; }', 'img { margin: 100px; }'], 'The image can then never be wider than its container.'),
      q(4, 'Which element should contain the main links of a website?', ['nav', 'h1', 'img', 'footer p'], 'nav tells browsers and screen readers that this is navigation.'),
      q(4, 'A label has for="phone". What must the input have?', ['id="phone"', 'class="phone"', 'type="for"', 'alt="phone"'], 'The for value of the label must match the id of the field.'),
      q(4, 'Why use type="email" and not type="text" for an email address?', ['Phones show a suitable keyboard and the browser checks the format', 'It sends the email by itself', 'It hides the text', 'It is required for colors'], 'The right type helps the user and catches simple mistakes.'),
      q(5, 'A client wants a website. What do you do first?', ['Ask who it is for and what visitors should do', 'Choose the colors', 'Write the media queries', 'Publish an empty page'], 'The purpose decides the content, and the content decides the structure.'),
      q(5, 'Why is a class better than a style attribute on twenty prices?', ['You can change all of them in one place', 'It loads a video', 'It is shorter to say', 'Style attributes do not work'], 'With a class, one rule changes every price.'),
      q(6, 'Everything below one paragraph is suddenly bold. What is the most likely cause?', ['A tag was not closed', 'The internet is slow', 'The file is too large', 'The page has two images'], 'An unclosed strong or b element also affects what follows it.'),
      q(6, 'Which tool shows which CSS rules apply to an element?', ['The Elements tab in the developer tools', 'The address bar', 'The task manager', 'The print preview'], 'Press F12 and choose the element.'),
      q(6, 'You publish a site on GitHub Pages. What must the first page be called?', ['index.html', 'first.html', 'home.css', 'page1.docx'], 'The server looks for index.html when no file name is given.')
    ],

    excel: [
      q(0, 'Which table is ready for filters and formulas?', ['One heading per column and one item per row, with no empty rows', 'Several items in one cell', 'An empty row after every item', 'Headings in the middle'], 'Excel then knows where the table starts and ends.'),
      q(1, 'You typed the total by hand and later changed one amount. What happens?', ['The total is now wrong', 'Excel corrects it', 'The amount goes back', 'The file is deleted'], 'Only a formula recalculates. A typed number stays the same.'),
      q(2, 'You sorted only the Amount column. What went wrong?', ['The amounts no longer belong to their descriptions', 'Nothing', 'The amounts were added up', 'The headings were deleted'], 'Always sort the whole table.'),
      q(3, 'C5 is 10. What does =IF(C5<10,"Order","OK") return?', ['OK', 'Order', '10', 'An error'], '10 is not less than 10, so the second value is returned.'),
      q(4, 'You copy =E2*H1 one row down, and it becomes =E3*H2. The rate is only in H1. What should the formula in the first row be?', ['=E2*$H$1', '=$E$2*H1', '=E2*H1*1', '=E2+H1'], 'The dollar signs lock the address of the rate.'),
      q(4, 'Which key adds dollar signs to an address in the formula bar?', ['F4', 'F1', 'Delete', 'Caps Lock'], 'F4 switches between relative and locked addresses.'),
      q(5, 'Which formula counts how many values in C2:C50 are below 10?', ['=COUNTIF(C2:C50,"<10")', '=SUM(C2:C50)', '=C2<10', '=AVERAGE(C2:C50)'], 'COUNTIF counts the cells that meet a condition.'),
      q(5, 'What does =SUMIF(B2:B9,"Food",E2:E9) do?', ['Adds the values in E where B is “Food”', 'Counts the word Food', 'Adds column B', 'Deletes other categories'], 'The first range is searched, and the last one is added up.'),
      q(5, 'Why do you put FALSE at the end of VLOOKUP?', ['To find only an exact match', 'To hide the result', 'To sort the table', 'To turn off the formula'], 'Without it, you can get the value of a similar item and not notice.'),
      q(6, 'A total is much too small, and some numbers are aligned to the left. What is the likely cause?', ['Some numbers are stored as text', 'The column is too narrow', 'The font is wrong', 'There are too many rows'], 'SUM ignores numbers that are stored as text.'),
      q(6, 'You receive an export for a report. What do you do first?', ['Save the original and work in a copy', 'Delete rows you do not like', 'Print it', 'Change the colors'], 'If you make a mistake, you can always go back to the original.'),
      q(6, 'What should the owner see first in a monthly report?', ['The most important number and the period', 'All the formulas', 'The list of duplicates', 'The name of the font'], 'Many people read only the top of the page.')
    ],

    bookkeeping: [
      q(0, 'A colleague asks you to record an expense, but there is no receipt. What do you do?', ['Ask for a document before you record it', 'Record it, because you trust them', 'Guess the amount', 'Record half of it'], 'There is no entry without a document.'),
      q(1, 'The total on an invoice is 117 KM, including 17% VAT. What is the net amount?', ['100 KM', '97.11 KM', '134 KM', '117 KM'], 'Divide the total by 1.17.'),
      q(3, 'A bakery made a profit, but its bank account is empty. How is that possible?', ['Customers have not paid their invoices yet', 'Profit is always wrong', 'The bank lost the money', 'It is not possible'], 'Profit and money in the account are not the same.'),
      q(3, 'Income is 8,000 KM and expenses are 6,500 KM. What is the profit?', ['1,500 KM', '14,500 KM', '6,500 KM', '8,000 KM'], 'Profit is income minus expenses.'),
      q(4, 'A company buys goods and will pay later. Which entry is correct (without VAT)?', ['Debit goods, credit owed to suppliers', 'Debit bank, credit goods', 'Debit owed to suppliers, credit goods', 'Debit income, credit bank'], 'Goods grow on the debit side, and the debt grows on the credit side.'),
      q(4, 'On which side do expenses grow?', ['Debit', 'Credit', 'Both', 'Neither'], 'Assets and expenses grow on the debit side.'),
      q(4, 'Debit and credit are equal. What does that prove?', ['Only that the amounts match, not that the accounts are right', 'That everything is correct', 'That the company makes a profit', 'That VAT is paid'], 'The amount may still be on the wrong account.'),
      q(5, 'An invoice from 10 April has a payment term of 15 days. When is it due?', ['25 April', '15 April', '10 May', '30 April'], 'Add the payment term to the date of the invoice.'),
      q(5, 'The same invoice arrives by email and by post. How do you avoid paying it twice?', ['Search for the invoice number before you enter it', 'Pay the larger one', 'Enter both', 'Throw both away'], 'The number tells you whether it is already in the books.'),
      q(5, 'The invoice charges for 50 pieces, but the delivery note says 45. What do you do?', ['Ask the supplier for a corrected invoice', 'Change the number on the invoice', 'Pay for 50', 'Do nothing'], 'You may not change the document. The supplier corrects it.'),
      q(6, 'The bank charged a fee that is not in the books. What do you do?', ['Enter it, with the bank statement as proof', 'Ignore it', 'Enter it as income', 'Change the bank statement'], 'The statement is the document for that expense.'),
      q(6, 'The books show 1,500 KM. A bank fee of 20 KM is missing from the books. What is the corrected balance?', ['1,480 KM', '1,520 KM', '1,500 KM', '20 KM'], 'The fee lowers the balance in the books.')
    ],

    'customer-support': [
      q(0, 'You solved the problem. What do you do before the conversation ends?', ['Confirm that it works and ask whether they need anything else', 'Hang up right away', 'Start the next call', 'Explain the history of the company'], 'Only the customer can confirm that it is really solved.'),
      q(1, 'You do not know when a part will arrive. What is the best thing to say?', ['“I will find out and call you by 3 p.m.”', '“It will surely be there tomorrow.”', '“I have no idea.”', '“Call us next week.”'], 'Promise only what you can do, and give a time.'),
      q(2, 'What belongs in the first sentence of a written reply?', ['The answer to the question', 'A long apology', 'The company’s address', 'An ad'], 'The customer wants to know the answer first.'),
      q(2, 'What do you do with a ready-made reply before you send it?', ['Adapt it to this customer', 'Send it as it is', 'Make it longer', 'Translate it twice'], 'Customers notice when a message was not written for them.'),
      q(4, 'You cannot solve a ticket before the promised reply time. What do you do?', ['Write that you are working on it and when you will reply', 'Wait until you have the solution', 'Close the ticket', 'Delete it'], 'A first reply with a time stops the customer from worrying.'),
      q(4, 'What must a handover to the next shift contain?', ['Open problems, promises with times and who takes over', 'Your opinion of the customers', 'Only solved tickets', 'What you had for lunch'], 'The next colleague should be able to continue right away.'),
      q(5, 'The internet works on the customer’s phone but not on their laptop, on the same Wi-Fi. Where do you look next?', ['At the laptop', 'At the cable in the street', 'At the phone', 'At the bill'], 'The connection works, so the problem is in the laptop.'),
      q(5, 'Why do you change only one thing at a time?', ['So you know what solved the problem', 'Because it is faster', 'So the customer gets tired', 'Because of the law'], 'After several changes at once, you do not know which one helped.'),
      q(5, 'Which question is the most useful at the start?', ['“When did it last work, and what has changed since?”', '“Did you break it?”', '“Are you sure?”', '“Why did you buy it?”'], 'The cause is often the last change.'),
      q(6, 'A caller wants the address on an order changed. What do you do first?', ['Check that they are the customer', 'Change it right away', 'Ask for their password', 'Read them the whole order'], 'Otherwise, a stranger could redirect the package.'),
      q(6, 'Which case do you escalate right away?', ['A customer says that the device gave them an electric shock', 'A question about colors', 'A thank-you message', 'A question about opening hours'], 'An injury is never an ordinary ticket.'),
      q(6, 'How do you say no to a refund properly?', ['Clearly, with the reason and an alternative', 'By not answering', 'With “maybe later”', 'With “those are the rules, goodbye”'], 'The customer understands the decision and still gets help.')
    ],

    'social-media': [
      q(0, 'A salon has many customers who work until 5 p.m. What do they need the most?', ['Online booking in the evening', 'A quote of the day', 'A longer company history', 'Five new networks'], 'Start with the problem of the typical customer.'),
      q(1, 'Which plan can a small shop keep up for months?', ['Three posts a week on repeating topics', 'Ten posts a day', 'A post when there is time', 'Everything on the first day of the month'], 'A steady pace is worth more than a burst.'),
      q(2, 'How many requests should a post contain?', ['One clear request', 'As many as possible', 'None', 'At least five'], 'People do one thing more easily than five.'),
      q(3, 'Post A: reach 400, 20 reactions. Post B: reach 1,000, 30 reactions. Which has the higher engagement rate?', ['Post A, with 5%', 'Post B, with 3%', 'They are the same', 'It cannot be calculated'], '20 / 400 = 5%, and 30 / 1,000 = 3%.'),
      q(3, 'What matters most to the owner of a bakery?', ['How many people ordered or came in', 'The number of hashtags', 'The color of the logo', 'How long the posts are'], 'Numbers from the network matter only if they help the business.'),
      q(4, 'Which goal can be measured?', ['Ten more orders a month through messages', 'Being more popular', 'Better posts', 'More energy on the page'], 'You can count orders and see whether the goal was met.'),
      q(4, 'A client offers you the password to their page. What do you suggest?', ['That they add you as an editor', 'That they change it to your name', 'That they send it by email', 'That you become the owner'], 'The client stays the owner and can remove your access.'),
      q(5, 'A customer publicly complains about a late order. What is the best reply?', ['Apologize and ask for the details in a private message', 'Delete the comment', 'Explain that they are wrong', 'Wait until it is forgotten'], 'Everyone sees that you take care of the problem.'),
      q(5, 'You find a perfect photo of a cake on the internet. May you post it?', ['Only if the license or the author allows it', 'Yes, if you mirror it', 'Yes, everything online is free', 'Yes, if it is small'], 'Someone owns the photo. Your own photo is the safest choice.'),
      q(6, 'An ad cost 30 KM and brought 60 clicks. What did one click cost?', ['0.50 KM', '2 KM', '30 KM', '0.05 KM'], '30 / 60 = 0.50.'),
      q(6, 'An order brings 8 KM of profit, and the ad costs 10 KM per order. What does that mean?', ['The ad loses 2 KM on every order', 'The ad is a success', 'The price is too high', 'Nothing'], 'The cost per order is higher than the profit from it.'),
      q(6, 'You test two versions of an ad. How do you find out what works better?', ['Change only one thing, such as the photo', 'Change everything at once', 'Show them in different years', 'Ask your friends'], 'If only one thing is different, you know what caused the result.')
    ],

    warehouse: [
      q(1, 'New milk arrives while older milk is still on the shelf. Where do you put the new milk?', ['Behind the older milk', 'In front of it', 'On the floor', 'In the aisle'], 'The older goods are then taken first.'),
      q(1, 'What does the location B-04-3 tell you?', ['Row B, rack 4, shelf 3', 'The price', 'The expiry date', 'The number of items'], 'With the label, you can find the goods without asking.'),
      q(2, 'The system says 60, and there are 57 on the shelf. What is the difference?', ['-3', '+3', '57', '117'], 'Three items are missing compared to the system.'),
      q(3, 'How do you lift a heavy box?', ['Bend your knees, with a straight back and the box close to your body', 'With straight legs', 'By twisting quickly', 'With one hand'], 'This way, your legs do the work and your back is protected.'),
      q(4, 'What does your signature on the delivery note mean?', ['That you received what is written on it', 'That you have seen the driver', 'Nothing', 'That the goods are paid for'], 'Write down the differences before you sign.'),
      q(4, 'Two packages look wet from the outside. What do you do?', ['Take photos, write it down and have the driver sign', 'Put them on the shelf', 'Dry them and say nothing', 'Throw them away'], 'Damage is easiest to prove while the driver is there.'),
      q(4, 'Which sentence belongs in a damage report?', ['“3 of 24 bottles are broken, photos taken, goods in zone D-01”', '“The driver was careless”', '“Some things are broken”', '“Terrible delivery”'], 'Facts, quantities and the place are what the next person needs.'),
      q(5, 'The shelf for an item on your pick list is empty. What do you do?', ['Report it', 'Take something similar', 'Skip it and say nothing', 'Close the order as complete'], 'Replacing goods on your own leads to a return.'),
      q(5, 'You are packing canned food and light bulbs. What goes at the bottom?', ['The cans', 'The light bulbs', 'It does not matter', 'The filling material only'], 'Heavy items go at the bottom, fragile ones on top.'),
      q(5, 'Of 400 lines, 388 were correct. What is the accuracy?', ['97%', '12%', '88%', '103%'], '388 / 400 × 100 = 97.'),
      q(6, 'You use 8 pieces a day, delivery takes 5 days and the reserve is 10. At what stock level do you order?', ['50', '40', '13', '23'], '8 × 5 + 10 = 50.'),
      q(6, 'The system and the shelf do not match. What do you do first?', ['Look for the reason', 'Change the number right away', 'Blame a colleague', 'Order more goods'], 'The item may be in the wrong place or not scanned.')
    ],

    'cv-and-interview': [
      q(0, 'Where do the most important things belong in a CV?', ['In the top third of the first page', 'On the last page', 'In the file name', 'Under hobbies'], 'Many applications are read quickly, and from the top.'),
      q(1, 'Which sentence best translates work in a shop into office skills?', ['“Handled the till and daily reports without differences”', '“Worked in a shop”', '“Sold things”', '“Was always on time, mostly”'], 'It shows accuracy and work with documents.'),
      q(2, 'You are asked about something you do not know. What is the best answer?', ['“I have not done that yet, but here is how I would learn it”', '“I know everything about it”', 'Silence', '“That is not important”'], 'Honesty and a plan are worth more than an invented answer.'),
      q(3, 'What do you do on the day after an interview?', ['Send a short thank-you message', 'Call five times', 'Post about it online', 'Ask why they have not called'], 'Two polite sentences are enough.'),
      q(3, 'What is a good question to ask the employer?', ['“What does the first week look like?”', '“What does your company do?”', '“Can I leave early?”', '“Do I have to work hard?”'], 'It shows that you are already thinking about the work.'),
      q(4, 'The ad asks for experience with cash. You worked at a till. What do you do?', ['Move that experience to the top and add a number', 'Leave it out', 'Send the same CV as always', 'Write “see above”'], 'Proof that matches the ad should be seen first.'),
      q(4, 'You do not have one skill from the ad. What do you write?', ['What you are doing to learn it', 'That you have it', 'Nothing about the job at all', 'That it is not needed'], 'Never invent a skill. Show that you are working on it.'),
      q(5, 'What is the main purpose of an application message?', ['To show why they should invite you for this job', 'To repeat the whole CV', 'To ask about the pay', 'To list your hobbies'], 'It connects your proof with what they need.'),
      q(5, 'Which sentence is the strongest?', ['“I trained four new colleagues in two years.”', '“I am a hardworking person.”', '“I am a team player.”', '“I am very motivated.”'], 'A concrete example proves what the others only claim.'),
      q(6, 'You applied twelve days ago and have not heard anything. What do you do?', ['Send one short, polite question', 'Apply again every day', 'Give up on all jobs', 'Write an angry message'], 'One reminder after about ten days is normal.'),
      q(6, 'You get an offer. What do you clarify before you accept?', ['Pay, hours, trial period and type of contract', 'Only the color of the uniform', 'Nothing, just accept', 'Who worked there before you'], 'You need these facts to decide.'),
      q(6, 'The employer says: “Start tomorrow, we will do the contract later.” What is the right answer?', ['“I am happy to start as soon as we sign the contract.”', '“No problem.”', '“I do not need a contract.”', '“Pay me in cash, then.”'], 'Do not start work without a contract.')
    ],

    'clear-communication': [
      q(0, 'A colleague says: “The machine is acting up again.” What do you ask first?', ['“What exactly happens?”', '“Is it bad?”', '“Did you do it?”', '“Again?”'], 'An open question gets you useful facts.'),
      q(1, 'Which message is the clearest?', ['“The delivery is late. It arrives at 2 p.m.”', '“There was traffic, then a call, so, you know…”', '“About the delivery…”', '“It will be here at some point”'], 'The most important thing comes first, with a time.'),
      q(2, 'Which sentence is useful feedback?', ['“Two boxes had no label, so the driver came back.”', '“You are always careless.”', '“This is terrible.”', '“Others are better than you.”'], 'It describes what happened and the effect, not the person.'),
      q(2, 'What comes at the end of good feedback?', ['A clear request', 'A threat', 'An old mistake', 'Silence'], 'The other person should know what to do differently.'),
      q(2, 'You have bad news for a customer. When do you say it?', ['In the first sentence', 'At the end of a long email', 'Only if they ask', 'Never'], 'People can react in time only if they know.'),
      q(2, 'Someone gives you feedback that you do not understand. What do you do?', ['Ask for an example', 'Defend yourself right away', 'Leave', 'Criticize them back'], 'An example shows what exactly you can change.')
    ],

    'sales-conversations': [
      q(0, 'Turn this feature into a benefit: “The jacket has a waterproof layer.”', ['“You will stay dry in the rain.”', '“The layer is 2 mm thick.”', '“It is made in a good factory.”', '“It has a layer and a zipper.”'], 'A benefit says what the customer gets.'),
      q(1, 'A customer says no. What do you do?', ['Thank them and leave the door open', 'Repeat the offer five times', 'Get offended', 'Lower the price every minute'], 'A person who was treated politely may come back.'),
      q(2, 'What do you do after the customer has explained what they need?', ['Summarize it to check that you understood', 'Show ten products', 'Go straight to the till', 'Talk about yourself'], 'A short summary prevents a wrong offer.'),
      q(2, 'How many options do you usually suggest?', ['Two or three', 'Ten', 'All of them', 'None'], 'Too much choice makes it hard to decide.'),
      q(2, 'The customer likes the backpack. What is a good next step?', ['“Shall I take it to the till?”', '“Are you sure?”', '“Others are more expensive.”', 'Say nothing and leave'], 'A simple question helps the customer decide.'),
      q(2, 'When do you offer something extra?', ['When it really helps with what they are buying', 'Always, as much as possible', 'When they are in a hurry', 'After they have left'], 'An extra that helps is a service. One that does not is pressure.')
    ],

    planning: [
      q(0, 'A task is important, but it is not due for a month. What do you do with it?', ['Put it in the calendar', 'Forget it', 'Do it instead of what is due today', 'Give it to someone else right away'], 'It will not become urgent if it has its own time.'),
      q(1, 'An application closes on Friday. When should the CV be ready?', ['On Wednesday, to leave time for corrections', 'On Friday at midnight', 'On Saturday', 'It does not matter'], 'Working backwards leaves you a reserve.'),
      q(2, 'What do you start from when you plan an event?', ['From the end, and what must be finished before it', 'From the decorations', 'From the easiest step', 'From the list of guests’ hobbies'], 'You then see what depends on what.'),
      q(2, 'Which step do you watch most closely?', ['The one that other steps are waiting for', 'The most colorful one', 'The cheapest one', 'The last one on the list'], 'If it is late, everything after it is late.'),
      q(2, 'What is wrong with “Someone should call the supplier”?', ['Nobody is named and there is no deadline', 'It is too short', 'Suppliers do not have phones', 'Nothing'], 'A task without a person and a date is usually not done.'),
      q(2, 'Paint must dry for one day before the shelves go in. When can the shelves be put in, if you paint on Monday?', ['On Wednesday', 'On Monday', 'On Sunday', 'Before painting'], 'Monday is for painting, and Tuesday is for drying.')
    ],

    'calm-under-pressure': [
      q(0, 'Three people want something from you at the same time. What do you do?', ['Say whom you will help first, and who is next', 'Do a little for each of them at once', 'Hide', 'Answer whoever is loudest every time'], 'People wait more calmly when they know the order.'),
      q(1, 'What belongs to recovering from a hard day?', ['Sleep, movement and a short break from work', 'Another shift', 'Thinking about it all night', 'Skipping meals'], 'Recovery is part of being able to work the next day.'),
      q(2, 'A customer is shouting. How do you speak?', ['Slower and quieter than they do', 'Louder than they do', 'Very fast', 'Not at all'], 'People often follow the calmer tone.'),
      q(2, 'What do you say instead of “calm down”?', ['“You have waited for an hour. Here is what I can do.”', '“You are overreacting.”', '“It is not my problem.”', '“Everyone is waiting.”'], 'Name what you hear, then offer the next step.'),
      q(2, 'Someone insults you. What is a good limit?', ['“I want to help. I can do that if we speak without insults.”', 'An insult back', '“I hate this job.”', 'Smile and accept it'], 'It is calm and clear, and still offers help.'),
      q(2, 'You feel unsafe because of someone’s threats. What do you do?', ['Move away and call for help', 'Stay, because it is your job', 'Threaten them too', 'Turn your back and ignore it'], 'Your safety comes first.')
    ],

    accuracy: [
      q(0, 'What do you do right after you finish an important document?', ['Take a short break, then check it', 'Send it at once', 'Delete the draft', 'Read it from the screen without stopping'], 'After a break, you see what is really written.'),
      q(1, 'Which step belongs on a checklist?', ['“Compare the total with the order”', '“Be good”', '“Remember everything”', '“Work hard”'], 'You must be able to tick it off.'),
      q(2, 'An invoice says 6 × 4.50 = 24.00. What is the correct amount?', ['27.00', '24.00', '10.50', '30.00'], '6 × 4.50 = 27.00.'),
      q(2, 'You corrected one line of an invoice. What do you check next?', ['The total, because it depends on that line', 'Nothing', 'The logo', 'The color of the paper'], 'One wrong line also makes the total wrong.'),
      q(2, 'Two totals differ by 27. Which mistake do you look for first?', ['Two swapped digits, such as 52 and 25', 'A missing page', 'A wrong date', 'A wrong name'], 'Swapped digits give a difference you can divide by 9.'),
      q(2, 'How does an experienced assistant check an order?', ['In several rounds, looking for one thing each time', 'Once, very quickly', 'Only the first line', 'By asking whether it looks fine'], 'Looking for one thing at a time, you notice more.')
    ]
  };

  app.data.courses.forEach((course) => course.questions.push(...bank[course.id]));
})(window.ReSkill);
