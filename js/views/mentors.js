/**
 * MENTORS: list, filters and booking.
 */
window.ReSkill = window.ReSkill || {};
window.ReSkill.views = window.ReSkill.views || {};

(function (app) {
  'use strict';

  const { addDays, findById, formatDateTime, matchesSearch, plural } = app.utils;
  const WEEKS_AHEAD = 3;
  let selectedMentorId = null; // mentor whose booking form is open

  /** Date -> '2026-12-29T18:00' in local time (toISOString() would convert it to UTC). */
  function toSlotValue(date, time) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}T${time}`;
  }

  /**
   * Turns weekly availability ("Tuesday at 18:00") into real future dates.
   * Goes day by day from today and keeps the days on which the mentor works.
   */
  function getUpcomingSlots(mentor) {
    const slots = [];
    for (let offset = 0; offset < WEEKS_AHEAD * 7; offset += 1) {
      const date = addDays(new Date(), offset);
      mentor.slots
        .filter((slot) => slot.day === date.getDay())
        .forEach((slot) => slots.push(toSlotValue(date, slot.time)));
    }
    return slots.filter((slot) => new Date(slot) > new Date());
  }

  /**
   * DOUBLE-BOOKING CHECK. Returns the reason why a slot is not available,
   * or an empty string when it is free. Two cases are blocked:
   *   1. this mentor is already booked at that time, by this or another user
   *   2. the user already has another call at that time
   */
  function getSlotConflict(mentorId, slot) {
    const isSameTime = (booking) => booking.slot === slot;
    const sameTime = app.store.getState().bookings.filter(isSameTime);
    const everyone = app.store.getAccounts().flatMap((account) => app.store.readUser(account.id).bookings);
    if (everyone.filter(isSameTime).some((booking) => booking.mentorId === mentorId)) return 'taken';
    if (sameTime.length > 0) return 'you have another call';
    return '';
  }

  // ---------- List ----------

  function mentorCard(mentor) {
    const nextSlot = getUpcomingSlots(mentor).find((slot) => !getSlotConflict(mentor.id, slot));
    const initials = mentor.name.split(' ').map((word) => word[0]).join('');

    return `
      <article class="mentor-card" data-category="${mentor.category}">
        <div class="mentor-card__header">
          <span class="avatar" aria-hidden="true">${initials}</span>
          <div>
            <h2>${mentor.name}</h2>
            <p class="mentor-card__role">${mentor.role}, ${plural(mentor.years, 'year', 'years')} of experience</p>
          </div>
        </div>
        <p>${mentor.bio}</p>
        <p class="mentor-card__topics">${mentor.topics.join(' · ')} · ${mentor.city}</p>
        <div class="mentor-card__footer">
          <p class="mentor-card__slot"><span>Next free slot</span>${nextSlot ? formatDateTime(nextSlot) : 'No free slots right now'}</p>
          <button class="button button--primary" type="button" data-book="${mentor.id}" ${nextSlot ? '' : 'disabled'}
            aria-label="Book a call with ${mentor.name}">Book</button>
        </div>
      </article>`;
  }

  function render() {
    const form = document.getElementById('mentor-filters');
    const category = form.elements['mentor-category'].value;
    const mentors = app.data.mentors.filter((mentor) => (
      (!category || mentor.category === category)
      && matchesSearch(form.elements.search.value, [mentor.name, mentor.role, mentor.bio, mentor.city, ...mentor.topics])
    ));

    document.getElementById('mentor-count').textContent = plural(mentors.length, 'mentor', 'mentors');
    document.getElementById('mentor-list').innerHTML = mentors.length > 0
      ? mentors.map(mentorCard).join('')
      : app.ui.emptyState(
        'No mentors match your search',
        'Try another category or a shorter word.',
        '<button class="button button--secondary" type="button" data-clear-filters>Clear filters</button>'
      );
    return 'Mentors';
  }

  // ---------- Booking ----------

  /** Fills the slot list. Taken slots stay visible but cannot be chosen. */
  function fillSlots(mentor) {
    const options = getUpcomingSlots(mentor).map((slot) => {
      const conflict = getSlotConflict(mentor.id, slot);
      return `<option value="${slot}" ${conflict ? 'disabled' : ''}>${formatDateTime(slot)}${conflict ? ` (${conflict})` : ''}</option>`;
    });
    document.getElementById('booking-slot').innerHTML = `<option value="">Choose a time slot</option>${options.join('')}`;
  }

  function openBooking(mentorId) {
    const mentor = findById(app.data.mentors, mentorId);
    const form = document.getElementById('booking-form');
    const { profile } = app.store.getState();

    selectedMentorId = mentorId;
    form.reset();
    app.validation.clearErrors(form);
    fillSlots(mentor);
    form.elements.name.value = profile.name;
    form.elements.email.value = profile.email;
    document.getElementById('booking-title').textContent = `Book a call with ${mentor.name}`;
    app.ui.openDialog(document.getElementById('booking-dialog'));
  }

  function handleBookingSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { required, minLength, email, fullName } = app.validation.rules;

    const values = app.validation.validateForm(form, {
      slot: [required('Choose a time slot.')],
      name: [required('Enter your full name.'), fullName],
      email: [required('Enter your email.'), email],
      message: [required('Write briefly what you would like to talk about.'), minLength(10, 'Write at least 10 characters.')]
    });
    if (!values) return;

    // Check again with the newest data: the slot may have been
    // booked in another tab while this form was open.
    app.store.reload();
    if (getSlotConflict(selectedMentorId, values.slot)) {
      fillSlots(findById(app.data.mentors, selectedMentorId));
      app.validation.setFieldError(form.elements.slot, 'This slot was just taken. Choose another one.');
      form.elements.slot.focus();
      return;
    }

    const isSaved = app.store.update((state) => {
      state.bookings.push({ id: app.store.createId('M'), mentorId: selectedMentorId, ...values });
    });
    if (!isSaved) return;

    document.getElementById('booking-dialog').close();
    render();
    app.ui.showToast('Booking saved. You can find it under My progress.');
  }

  function init() {
    const filters = document.getElementById('mentor-filters');
    const bookingForm = document.getElementById('booking-form');

    filters.addEventListener('input', render);
    filters.addEventListener('submit', (event) => event.preventDefault());

    document.getElementById('mentor-list').addEventListener('click', (event) => {
      const bookButton = event.target.closest('[data-book]');
      if (bookButton) openBooking(bookButton.dataset.book);

      if (event.target.closest('[data-clear-filters]')) {
        filters.reset();
        render();
        filters.elements.search.focus();
      }
    });

    bookingForm.addEventListener('submit', handleBookingSubmit);
    app.validation.clearErrorsOnInput(bookingForm);
  }

  app.views.mentors = { init, render };
})(window.ReSkill);
