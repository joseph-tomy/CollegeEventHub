const express = require("express");
const Event = require("../models/Event");
const auth = require("../middleware/auth");

const router = express.Router();

// helper to ensure admin role
function ensureAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  next();
}

// get all events (protected) - populate createdBy
router.get("/", auth, async (req, res) => {
  try {
    const events = await Event.find().populate("createdBy", "username email");
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// get events the current user has registered for
router.get('/registered', auth, async (req, res) => {
  try {
    // check both students and coordinators arrays
    const q = { $or: [ { students: req.user.id }, { coordinators: req.user.id } ] };
    const events = await Event.find(q).populate('createdBy', 'username email');
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// create event (protected)
router.post("/", auth, async (req, res) => {
  try {
    // only admins can create events
    if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

    const { title, description, date, location } = req.body;
    if (!title) return res.status(400).json({ error: "title is required" });

    const newEvent = new Event({
      title,
      description,
      date,
      location,
      createdBy: req.user?.id
    });

    await newEvent.save();
    const populated = await newEvent.populate("createdBy", "username email");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// register current user for an event
router.post('/:id/register', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const role = req.user?.role || 'student';
    // determine target array and legacy fallback
    const arrName = role === 'coordinator' ? 'coordinators' : 'students';
    const existing = (event[arrName] || []).some(a => a.toString() === req.user.id) || (event.attendees || []).some(a => a.toString() === req.user.id);
    if (existing) return res.status(400).json({ error: 'Already registered' });

    // push to proper array
    event[arrName] = event[arrName] || [];
    event[arrName].push(req.user.id);
    await event.save();
    res.json({ message: 'Registered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// unregister current user from an event
router.post('/:id/unregister', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const role = req.user?.role || 'student';
    const arrName = role === 'coordinator' ? 'coordinators' : 'students';
    // find index in new arrays, with fallback to legacy attendees
    let idx = (event[arrName] || []).findIndex(a => a.toString() === req.user.id);
    if (idx === -1 && event.attendees) idx = event.attendees.findIndex(a => a.toString() === req.user.id);
    if (idx === -1) return res.status(400).json({ error: 'Not registered' });

    if (event[arrName] && event[arrName].length && event[arrName][idx]) {
      event[arrName].splice(idx, 1);
    } else if (event.attendees) {
      // legacy fallback
      event.attendees.splice(idx, 1);
    }

    await event.save();
    res.json({ message: 'Unregistered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN: list registrations for a single event
router.get('/:id/registrations', auth, ensureAdmin, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('students', 'username email').populate('coordinators', 'username email');
    if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json({ eventId: event._id, title: event.title, date: event.date, location: event.location, students: event.students || [], coordinators: event.coordinators || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN: list all events with their registrations (compact)
router.get('/registrations', auth, ensureAdmin, async (req, res) => {
  try {
    const events = await Event.find().populate('students', 'username email').populate('coordinators', 'username email').select('title students coordinators');
  const out = events.map(e => ({ id: e._id, title: e.title, date: e.date, location: e.location, students: e.students || [], coordinators: e.coordinators || [] }));
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN: delete an event
router.delete('/:id', auth, ensureAdmin, async (req, res) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ error: 'Event not found' });
    await ev.remove();
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN: remove a specific user's registration for an event
router.delete('/:id/registrations/:userId', auth, ensureAdmin, async (req, res) => {
  try {
    const { id, userId } = req.params;
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    // try removal from both arrays
    let removed = false;
    ['students', 'coordinators'].forEach(arr => {
      if (event[arr]){
        const idx = event[arr].findIndex(a => a.toString() === userId);
        if (idx !== -1){ event[arr].splice(idx, 1); removed = true }
      }
    })
    // legacy fallback
    if (!removed && event.attendees){
      const idx = event.attendees.findIndex(a => a.toString() === userId);
      if (idx !== -1){ event.attendees.splice(idx, 1); removed = true }
    }
    if (!removed) return res.status(404).json({ error: 'Registration not found' });
    await event.save();
    res.json({ message: 'Registration removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
