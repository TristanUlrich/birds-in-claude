# Birds in Claude

A real bird lives in each of your projects. When Claude finishes a long turn, it sings a
short phrase somewhere in the garden. When Claude needs you (a permission, a question, an
error), it comes to your window. If you don't answer, it comes back once, a minute later and
a little softer, then leaves you alone. Nothing ever loops.

47 birds, all recorded outdoors by people who love them: blackbird, nightingale, robin,
tawny owl, eagle-owl, loon, kookaburra, bellbird, kea... The first time you work in a project
it gets its own bird, never one another project already has. A session opened in your home
folder takes the bird of the folder it works in. You soon know which session
is calling without looking.

## Install

In Claude Code:

```
/plugin marketplace add TristanUlrich/birds-in-claude
/plugin install birds-in-claude@birds-in-claude
```

Then type `/bird` in any project to meet its bird.

## The panel

Everything is in one panel, no commands needed. It never opens by itself: click the bird on
your message box, right-click anywhere in the app and choose **Birds**, or type `/bird`. In it:

- the take this project's bird sang last, drawn as its sonogram (the sound's pitch over time,
  in the bird's own colour), with the bird beside it
- every song, call and visit of the bird, each with its sonogram: press play and a playhead
  crosses the picture while the bird on your message box sings along; press again to stop.
  A take you don't like can be skipped, and the bird never sings it again
- your other open sessions, with their birds: which one needs you, which are working
- this project's bird, picked from a menu of all 47, and quiet in this project or not
- every setting, one row each; a pick applies at once, to every session

## Commands

| | |
|---|---|
| `/bird` | this project's bird, with a phrase to hear it, and its panel |
| `/bird help` | every command |
| `/bird list` | every bird, and which project has which |
| `/bird kookaburra` | give this project another bird (any part of the name works) |
| `/bird random` | a bird no other project has |
| `/bird play call loon` | listen to a bird without keeping it (`done`, `call` or `visit`) |
| `/bird off`, `/bird on` | mute or unmute this project |
| `/bird radio`, `/bird radio 2h`, `/bird radio off` | the birds of all your projects around you, near and far, for half an hour or as long as you say |
| `/hush`, `/hush 20m`, `/hush 2h`, `/hush off` | quiet every project for a while |

While birds are hushed or the radio plays, the status line says until when.

## A garden, not a queue

Your sessions share one garden. Birds don't wait in line: when two sessions finish
together, both sing, the way birds do. The one that arrives second sings from further back,
a moment later, so the two voices sit at different distances instead of on top of each
other. If the first bird is about to stop, the second waits and answers it. A call always
comes close, whatever else is singing, because it is for you. With three birds already
singing, a fourth finish keeps quiet rather than turn the garden into noise.

Every bird also has its own corner of the garden: the blackbird to the left, the robin to
the right. With headphones or two speakers you hear where a song comes from, and the bird
moves the way birds do. Most songs come from near where it last sang, sometimes from another
perch in its corner, and it never strays into another bird's. On a visit it flies in from its
side, settles, sings, and flies off again. A call leaves the tree and comes to the middle, in
front of you. Movement can be wide, natural (the default) or subtle; birds can also keep still,
each on its own spot, or all sing from the middle.

Distance is real, not just volume: far songs are their own recordings, duller and with a
little of the garden's space around them, as birds sound across a lawn.

## When it keeps quiet

A notification you learn to ignore is worse than none, so the bird holds back:

- **Short turns.** No song for a turn under 20 seconds: you were probably watching.
- **You stopped it.** No song after you press Esc or Stop.
- **Claude is in front.** Finishes sing from further away (or not at all, if you prefer).
  Calls still come, since you may be looking at another session.
- **Calls, meetings and dictation.** While any app is using a microphone (a call in Meet,
  Discord, Slack, WhatsApp, a dictation app), while a Zoom meeting runs, or while FaceTime or
  Teams is in front, sounds wait. The mod only asks macOS whether a microphone is busy, the same
  thing that lights the orange dot; it never listens.
- **A macOS Focus.** Finishes wait while a Focus is on (when macOS lets the mod see it). Calls
  still come.
- **A hush.** Sounds wait until it ends.
- **Kept, not lost.** What waited comes afterwards, one per session, a few seconds apart from
  the other sessions', never all at once. A finish is dropped if you are already back at work in
  that session, a call once it is answered, anything after two hours.
- **Quiet hours** and quiet projects: nothing, and nothing kept.
- **No repeats.** A bird never sings the same take twice in a row.
- **You came back.** The moment you type, a bird still singing flies off.

## Settings

Set in the panel, or in the plugin's settings (the panel's pick wins).

| Setting | Default | |
|---|---|---|
| Volume | 60 | 0 to 100 |
| When Claude is done | phrase | `phrase`, `visit` (the bird lands, sings a while and flies off), `silent` |
| When Claude needs you | call | `call` (with one reminder), `once`, `silent` |
| Where your bird sings | window | `desk` (close), `window`, `garden` (far) |
| Birds in space | moving | `moving`, `fixed` (one spot each), `off` (all in the middle) |
| How much birds move | natural | `subtle`, `natural`, `wide` |
| Notifications | calls | `calls` (when Claude needs you), `all` (also when done), `none`. A click opens the session |
| Sing after (seconds) | 20 | shortest turn that gets a song |
| When Claude is the app in front | softer | `softer`, `silent`, `same` |
| Quiet hours | none | for example `22-8` or `12:30-14` |
| Keep sounds for later during calls | on | |
| Quiet in a Focus | on | |
| Show a line | on | `Blackbird · nonet is done · fix the share button…` by the prompt |

## The sounds

Every bird has six short phrases for "done", four calls and two visits, cut from long field
recordings, cleaned, placed in space and levelled so no bird is louder than another. Calls
sit a little louder than finishes. Each phrase and call also has a far twin.

On a Mac the sounds play through the system, placed and moved by macOS's own audio player. In the Claude app on Windows, and in cloud
sessions, the app is handed one WAV phrase and one WAV call per bird. In a Linux or Windows
terminal the mod stays silent, and the line by the prompt still shows.

## Licence

The code is MIT. The sounds come from recordings on [xeno-canto](https://xeno-canto.org) and
[Wikimedia Commons](https://commons.wikimedia.org) and keep their licences (CC BY-SA,
CC BY-NC-SA, CC BY-NC or public domain). Every recordist is credited in `CREDITS.md`. Since
some licences are non-commercial, Birds in Claude is free and will stay free.
