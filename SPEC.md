# What is the Business Problem?

- As a respiratory therapist, I have multiple patients and need to document the settings of any respiratory machines they are on, which can be extensive (e.g., ICU ventilator)
- I am not always able to chart at their bedside (e.g., no computer in room, got called away to something else)
- a common practice at many hospitals is to take pictures of the settings and when time allows use them to document from
- 2 problems with this:
  1. pictures are usually stored on device storage, which has security issues if other apps have access and/or photo repository auto-deploys to cloud (e.g., iCloud or Google Photos)
  2. you don't get any reminders that you need to actually document using the photo

# Solution?

- small application for taking and securely storing clinical photography with auto-delete enabled by default
- no internet connection, all photos never leave local device storage
- for each photo set, enable to-do functionality that allows user to check off photo sets they've documented on otherwise send them a reminder

## Definition of Good Enough?

1. allow photo capture and secure storage
2. allow auto delete
3. enable todo and reminder

## Nice-to-Haves

- combining a series of continuously taken photos in a set
- tag photos with some identifier
- group photos by identifier
- display all photos

## Understand

### Assumptions

### Unknowns

## Plan

- determine the app architecture/file structure
- enable photo capture
- enable secure storage
- enable auto-delete
- enable to do on photos

## Code

## Later

- multi language support
