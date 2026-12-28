# Finding an idea

Use this before building, or when a piece is well made and still ordinary. The steps come from practice and from the studies in `evidence.md` section 11. They are not a proven recipe.

What small blind trials with AI agents and AI judges showed (three subjects and nine ideas per version each time, no people asked):
- Without step 5, ideas were newer but weaker to look at. With it, they were rated ahead on both.
- With the visitor check in step 6, on subjects the guide had not been written around, two judges who saw only what is visible on the screen placed the new ideas in the first three places of six for every subject. They also understood the rule far better (about 6 against 3 in ten). The ideas were somewhat harder to build, which is why step 6 now asks for the hardest part.
- Separate runs still met now and then in the same idea. Letting chance make the final choice stopped that in one trial, but three of four judges then liked the set slightly less.

## The trap: clever ideas are shared too

Everyone knows to avoid the cliché. The next idea, the clever one, is the real trap. In a trial, six AI agents that could not see each other were each asked for four new ideas on three subjects. No one proposed a cliché. This is what came back:

| Subject | Idea | Agents who had it |
|---|---|---|
| Waiting | A field of hairs or velvet leaning towards an empty edge | 6 of 6 |
| Waiting | Water below its freezing point that has not frozen yet | 5 of 6 |
| Waiting | One enormous drop that does not fall | 4 of 6 |
| Rust | A fire that burns at the speed of rust | 5 of 6 |
| Rust | Iron filings that rust and fall from a magnet | 3 of 6 |
| A city's electricity | Wires that sag under the load | 3 of 6 |

Each agent believed its idea was unusual. Asking for "something nobody has seen" did not help, because they all draw on the same knowledge. What helps is bringing in something from outside, and noticing the habit you are in.

## 1. Bring in something that is not in your head

**Ask the artist** at most three short questions, and wait for the answers:
- What have you seen with your own eyes that belongs to this?
- What does everybody get wrong about it?
- What should a stranger feel, or do, in front of it?

Take photos, sounds, objects and data too. One real detail from their life is worth more than ten invented ideas, because no one else has it.

**If nobody can answer**, go to one particular source outside art: a repair manual, a diary, an accident report, a worker's account, one strange day in the data. Read it for what surprises you and write down five concrete details. If there is data, look at it before having ideas; the odd hour is often the piece.

**If you cannot look anything up**, choose one specific case (a place, an hour, a job) and work from that. Mark the details as imagined, and never pass them on as facts.

Leave image generators and lists of "generative art ideas" for later. They lead back to the average.

## 2. Empty the well

Write at least twelve ideas quickly, as short titles, clichés included. Do not develop any of them.

**Crowd check.** If you can start helpers, give three of them only the bare subject and ask each for four titles. Tell them nothing about your list. An idea that two of you had is shared. Without helpers, treat all twelve as shared.

**The second well.** Behind the titles lies another shared layer. Write down as well:
- the three curious facts that everyone who looks this subject up will find (the famous place, the record, the odd experiment),
- the one gesture or saying that everyone connects with it.

These feel like discoveries, and separate runs arrive at the same ones, however different the pictures they then make. Treat them as shared too. In your own reading, prefer what stands in the middle of a dull source over what a search shows first.

Shared does not mean forbidden. It means the idea is not enough yet: use it only with something from step 1 that changes what is seen.

## 3. Name the habit, then break it

Ideas can look different and have the same skeleton. Write yours down along these lines. If most answers are in the second column, you are in the usual place.

| Choice | The habit | Other places to go |
|---|---|---|
| Picture | A field or surface, seen straight on | A place, a thing with an inside, a cut-through, a view past something, two views at once |
| Ground | Dark, with something glowing | Daylight, white, flat colour, colours that quarrel |
| Time | Slow build, one rare event, start again | A rhythm, two speeds that disagree, a sudden change and then living with it, a real ending |
| Cause | A surprising fact of physics | A decision, a rule from a game or a queue, a mistake, a habit, where the viewer stands |
| Parts | Thousands of equal grains | One thing; two that do not get along; five with different characters |
| Feeling | Quiet awe | Funny, greedy, tender, impatient, embarrassed, proud, stubborn |
| Viewer | Watches | Is awaited, is ignored, is answered too late, makes it worse |
| Subject | Its look, or its science | The work around it, who gains, what people do to hide it, what it leaves behind |

Change two or three lines, not all of them. A piece that breaks every habit is usually only confusing. With two materials, the one-material test becomes: do both belong to the same world?

**The artist's taste comes first.** If they love dark, quiet, abstract work, that is a choice and not a habit. Leave those lines alone and break others.

**Breaking habits is a habit too.** In a second trial, three agents were given this table without the draw below. Their ideas were livelier, but all three moved to sunny, comic scenes, and for the subject of salt all three chose the same picture: animals licking a salt block. So do not decide yourself which way to go. Let chance do it.

## 4. Take different roads

**Draw first.** An AI cannot pick at random; separate runs "randomly" pick the same things. This script uses the computer's own chance:

```bash
node scripts/draw.mjs --count 4 --keep ground,parts
```

`--keep` names the lines of the table that the artist wants left alone; leave it out if there are none. Each hand gives a road, a pair of eyes, a place, a rule, two possible bodies for step 5 and two lines to change. Make one candidate from every hand, including the awkward ones, and do not draw again until you like it. The hand is a way in, not a list of ingredients: keep the one or two parts that open something and drop the rest. A nurse or a car park need not appear in the picture.

Then add one or two candidates of your own. Use a detail from step 1 in at least half of all of them. Without Node, open any book at three random pages and take the first thing named on each. If you have helpers, let each take one road and think as a different ordinary person (a nurse, a roofer, a night guard), not as a brilliant artist: ordinary points of view gave more varied ideas.

- **The bare verb.** Say what the subject does to its neighbours without naming it: "it arrives where nobody is looking after things". Find something quite different that does the same, and build that.
- **The witness.** Who else is there: a tool, an animal, the night shift, whoever comes next? What do they notice that we do not?
- **The borrowed procedure.** Take a rule from a kitchen, a game, an office or a craft, and let the subject run on it.
- **The one case.** Not the railway but one platform at 4:10. Not a year of data but the hour when it went wrong.
- **The tasteless version.** What would embarrass the tasteful one? Too fast, too funny, too sweet. Find what is alive in it and keep that.
- **The unfamiliar tradition.** Study one kind of art you do not know, slowly, for how it orders space and time. Take the structure, not the look. Do not imitate a living artist's style, and name the source.
- **Play first.** Build a small system with no subject at all and wait until it does something you did not plan. Then ask what it knows about the subject.

## 5. Give it a body

Steps 1 to 4 find something true and particular. That is half of an idea. The other half is a picture that stops a person who knows nothing about it. Ideas made with steps 1 to 4 alone tend to lean on props that have to be recognised, and then they are hard to build and weak to look at.

For each candidate you like:

1. **Write the truth of it in one line, without objects.** Best is a small contradiction that is really so: "the reflection is still in yesterday", "what is worn most shines most".
2. **Remove the props.** A bus, a broom, a sheet of paper or a table is read as an illustration of itself. Keep only what the prop *did*.
3. **Find three materials or systems in which that same thing really happens.** Try the two bodies from the hand first, then one of your own. Without this, separate runs drift to the same few: water, cloth, light through gaps, layers being worn away. If neither drawn body can truly do it, say why in half a sentence and draw once more (`--count 1`). One simple rule should make the whole picture, so that nothing has to be drawn by hand.
4. **Choose the body with the strongest large movement**: visible from across the room, surprising in its first second, and with something at stake inside the first thirty seconds (will it hold, will they meet, where will it break?). A small joke or a line that slowly gets longer is not enough for a wall. The AI visitors in our trials stayed where one thing did something to another and got an answer, and walked past handsome cloth, sand and velvet where nothing seemed to happen to anyone.
5. **Check that the particular thing survived.** If the body is gorgeous and the truth is gone, you are back in the well. Try the next body.

Example: "somebody who always arrives a moment late" began as people squeezing into a theatre row. Without the props it is "one part cannot keep up with the others". As a body: a printed image moving in the wind whose yellow ink lags behind, so that the colours are right only in the rare calm.

Two devices are worn out, so use them only when they are the point: a thing shown only by its absence or its trace, and an ending where marks pile up and become scars. Other endings are: the rule turns round, the parts change places, it becomes calm and stays so, only one thing is left, it is exactly as before except for one difference.

## 6. Choose

People tend to choose the safe idea over the original one, and to rank their best idea second. So do not take the favourite at once. Put every candidate through these:

1. **Stop.** Hide the title and the explanation. Would a stranger stop at the first second, and is there a reason to stay for the next thirty? If it is only interesting once explained, it goes back to step 5.
2. **Swap the title.** Give the piece another subject's name. If it fits as well, the idea is not about this subject yet. The leaning hairs would do for waiting, longing, listening or wind.
3. **Can the code carry it?** Living pieces are strong when a behaviour does the work: flowing, growing, colliding, wearing, crowding, light falling. If the idea needs a convincing animal, face, hand, rope, fold of paper or furnished room, it will be judged as an illustration, and usually a weak one. Then **name the hardest part** and how one person would do it: many bodies touching, stiff things snapping, a liquid that turns solid and paper that curls are each a project of their own. Look for a simpler rule that shows the same event (a height map, a field, a front that moves, springs on a grid). If there is none, choose another body.
4. **The visitor.** Most people see a piece for less than half a minute, know only the subject and read nothing. Write down only what is *visible* in the first second and after thirty seconds, with no title, no reason and no word from the idea sentence. Give that to a helper who knows nothing else and ask: what is happening, what will happen next, what could it have to do with the subject? Without a helper, answer as a tired person with a suitcase.
   - They see the rule and sense the link: keep it.
   - They see the rule but not the link: change the body, so that the subject's own gesture is in the movement.
   - They see only a pretty pattern: the rule is too small, too slow or happens in too many places. Let **one large event at a time** show it from start to finish, with a clear before and after, and repeat it differently.
5. **Retell.** Finish the sentence "there was this wall where ...". If it needs a second sentence, simplify the rule, not the picture.
6. **The second favourite.** Ask *why* it should exist, not how to build it. Is it the better one?

An idea must pass 1, 2 and 4. Passing only the first gives handsome wallpaper; passing only the second gives a clever remark; failing the fourth means only its maker will enjoy it.

Offer the artist three: the one you believe in, the strangest that could work, and the simplest. Give each one sentence, its first second and its main risk, and say which you would build. At least two of the three must have grown from a drawn hand. Do not blend two ideas to please everyone; the blend is nearly always weaker than either.

The choice is the artist's. If they cannot be asked, take the one that did best in the tests above. Only when being unlike what others would make matters more than anything else, let chance decide between the two strongest: `node scripts/draw.mjs --pick "One|Two"`. The idea that feels most natural to you is the one other runs take too, but chance has a price: it does not know which is better.

Before calling an idea new, search for it. Say "I did not find one", never "nobody has done this".

## 7. Sketch to find out, not to prove

Build three tiny sketches of the *behaviour*, in grey, without polish. They should differ in rule, not in settings; two are enough if one is clearly alive. Look at them running and ask what happened that you did not plan. Save it, even if it is a bug.

The idea may change here. Many generative artists find the piece while building, and explain it afterwards. If a sketch turned out more alive than the plan, follow the sketch and rewrite the sentence.

If the sketch is dull, first change the rule, then the idea. Do not repair it with colour, glow or more particles.

## 8. Protect the strange part

Write one line: *the strange part is ...*. Polishing pulls everything towards the average: softer, darker, more balanced. At every draft check that the strange part is still there and at least as strong. If a fix weakens it, look for another fix.
