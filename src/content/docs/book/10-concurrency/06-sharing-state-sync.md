---
title: "10.6. Sharing state: sync"
description: "The sync package's types for state several tasks share: Arc, locks, atomics, wait groups, conditions, barriers, semaphores, Lazy and Sharded."
---
Some state genuinely must be reached from several tasks: a counter, a cache, a cancellation flag. The `sync` package has the types for it. The compiler checks their use with the rules of [Borrows: ref and mut](/book/06-borrows/) and nothing added.

## Sharing a value: `Arc`

**`sync.Arc<T>`** is a handle on a value shared between tasks, as `rc.Rc` is within one.

- `sync.NewArc(v)` makes the first handle, and `Clone` another.
- `Get` lends the value for reading.
- The value is dropped with the last handle.
- An `Arc<T>` is `Send` when `T` is, so each task gets a clone of its own.
- An `Arc` never lends its value for changing.

## Locks: `Mutex` and `RwLock`

**`sync.Mutex<T>`** owns a value and lends it for changing to one task at a time.

- `Lock` waits for the lock and returns a guard.
- `Get` on the guard lends the `mut T`.
- The guard gives the lock back when it is dropped, at the end of its scope.

A free lock goes to whichever task asks first, which keeps a busy lock busy. But a task woken to take it that loses the race is handed the lock at the next unlock. So no task waits for ever behind tasks that keep coming.

**`sync.RwLock<T>`** lends its value either for reading to any number of tasks, with `Read`, or for changing to one, with `Write`. Each returns a guard of its kind. A task waiting to write holds back the readers that come after it, as Go's `RWMutex` does, so readers cannot keep a writer out. A task therefore does not `Read` again a lock it is reading.

**A deadlock of locks panics instead of hanging.**

- A task that calls `Lock` on a mutex it already holds, through a second handle such as another clone of its `Arc`, panics with `deadlock: the task waits for a lock it holds`. The trace names the `Lock`.
- A build with `-debug` also finds a cycle, two tasks or more each holding a lock the next waits for, and panics in the task that closes it.
- A release build leaves a cycle to the whole-program report, `all tasks are asleep - deadlock!`, since keeping track of every waiting task slowed a contended lock by two fifths.
- Locks taken for reading, and waits on a `Cond`, a `Barrier`, a `Semaphore` or a channel, are not checked.

**`TryLock`, `TryRead` and `TryWrite`** take the lock only if they can at once. They return the guard as an option, `None` when the lock is held. They never wait, so they never wait for ever. A task that may already hold a lock through another handle, or that would take two locks in an order another task reverses, can try the second and back off instead of hanging. `TryRead` is refused while a writer waits, as `Read` would wait behind it.

## Atomics: `Counter` and `Atomic`

**`sync.Counter`** is an `int` several tasks add to as one step each, `hits.Add(1)`, with `Load`, `Store`, `Swap` and `CompareAndSwap`. It is one instruction, with no lock: nothing parks and nothing is allocated.

**`sync.Atomic<T>`** holds a value of any type that is `Send`, `Clone` and `Eq`, which tasks read and replace as one step each:

- `Load` gives a copy.
- `Store` and `Swap` replace it.
- `CompareAndSwap` replaces it when it equals the value expected, by its `Eq`.

The type decides the cost. The methods and their meaning are the same for every type.

| Type | How each step runs |
|---|---|
| A `Word`: the integers, `bool`, an enum whose variants carry no fields, and a type declared over one of them with no `Drop` and no `Eq` or `Clone` of its own | one instruction a step, never blocking |
| `f32` and `f64` | one instruction a step, on their bits |
| every other type: `string`, a struct or an enum with fields, an option, a result, a tuple, a type with an `Eq` of its own | under a lock of the runtime's, one of a fixed table that the atomic's address selects |

- `sync.NewAtomic(Idle)` makes one for a state, and `sync.NewAtomic(false)` for a flag.
- For `f32` and `f64`, `CompareAndSwap` compares the values by `Eq`, since `0.0` equals `-0.0` and NaN equals nothing. It exchanges the bits when they are unchanged, and tries again otherwise.
- For a type under the runtime's lock, its `Clone` and `Eq` run under that lock. So neither may use another atomic of such a type, which could find the lock held and stop the program as a deadlock.
- A type that is not `Send`, `Clone` and `Eq`, such as one holding an `rc.Rc`, a slice or a map, is refused. A value changed in more than one step is a `Mutex`.
- An atomic is exactly its value, `Atomic<bool>` one byte, and allocates nothing.

`Counter` and `Atomic` both take `ref self`, as a lock does, since what they hold is what makes a change through a `ref` safe. Neither is ever copied, since two copies of one would diverge in silence: `Atomic` lists [`NoCopy`](/book/27-writing-snello/09-a-value-that-is-never-copied/).

## Waiting for tasks: `Once`, `WaitGroup`, `Cond`, `Barrier` and `Semaphore`

**`sync.Once`** runs a function the first time `Do` is called, and never again.

**`sync.WaitGroup`** counts tasks with `Add` and `Done`, and waits for zero with `Wait`.

- A `WaitGroup` is an owned handle like a channel. A task is given its own with `wg.Clone()` before the `spawn`, and the counter is freed with the last handle.
- `wg.Spawn(f, a)` spawns a task that runs `f(a)`, as `spawn f(a)` does, and counts it in and out itself. The task's value `a` is moved in beside the closure, as a spawned call's argument is: `wg.Spawn(func(h sync.Arc<sync.Counter>) { h.Get().Add(1) }, hits.Clone())`. Several values go as one tuple.
- The closure itself captures only copies, since a closure stored in a `func` value does. What the task needs goes in `a`.

**`sync.Cond`** is where tasks wait for a value under a `Mutex` to change.

- `c.Wait(mut g)` gives back the lock the guard `g` holds, waits for a `Signal` or a `Broadcast`, and takes the lock again before it returns, so `g` lends the value again.
- `c.WaitWhile(mut g, waiting)` waits for as long as `waiting` says so of the value. It is the loop every wait needs, since a wake only says the value may have changed.
- A task is in the queue before it gives the lock back, so a `Signal` sent after that is never missed.
- `Signal` wakes the task that has waited longest, `Broadcast` every one.

**`sync.Barrier`** holds tasks back until `n` of them have arrived, then lets them all go, and starts the next round. `b.Wait()` gives `Some(true)` to the task that arrived last, the one to do the round's single piece of work, and `Some(false)` to the rest.

**`sync.Semaphore`** holds units that tasks take and give back, which bounds how many run some work at once.

- `s.Acquire(n)` waits until `n` units are free, and returns a `Permit` holding them, which gives them back when it is dropped.
- `TryAcquire(n)` takes them only if they are free now.
- Tasks are served in the order they asked, so a request for many units is not passed over for ever by requests for one.
- A `Permit` owns a handle on its semaphore, so it moves into the task whose work it bounds.

`Cond`, `Barrier` and `Semaphore` are owned handles, as a `WaitGroup` is, each task given its own with `Clone`. Their waits are where a cancel lands ([Cancellation and deadlines](/book/33-cancellation-and-deadlines/)):

- `Wait` and `WaitWhile` return `false`, with the lock taken again.
- `Barrier.Wait` and `Acquire` give `None`. A cancelled arrival at a barrier is withdrawn, so its round waits for another task.

## A value made once: `Lazy`

**`sync.Lazy<T>`** holds a value made the first time it is asked for. `sync.NewLazy(f)` makes it. `Get` runs `f` on the first call and lends the value to every call after, each of them one atomic read. It is lent with `ref`, so a package variable can hold one ([Package variables](/book/10-concurrency/07-package-variables/)).

## Two examples

A queue handed from one task to another:

```snello title="queue.snello"
# package main
#
# import (
# 	"fmt"
# 	"sync"
# )
#
# func main() {
jobs := sync.NewArc(sync.NewMutex([]int{}))
ready := sync.NewCond()
done := sync.NewWaitGroup()
q := jobs.Clone()
c := ready.Clone()
w := done.Clone()
done.Add(1)
spawn func() {
	g := q.Get().Lock()
	if c.WaitWhile(mut g, func(xs ref []int) bool { return len(xs) == 0 }) {
		fmt.Println(g.Get().Pop() ?? 0) // 7
	}

	w.Done()
}()

{
	g := jobs.Get().Lock()
	g.Get().Push(7)
}

ready.Signal()
done.Wait()
# }
```

```text
7
```

A counter four tasks add to:

```snello title="counter.snello"
# package main
#
# import (
# 	"fmt"
# 	"sync"
# )
#
# func main() {
counter := sync.NewArc(sync.NewMutex(0))
wg := sync.NewWaitGroup()
for i := 0; i < 4; i++ {
	c := counter.Clone()
	w := wg.Clone() // the task's own handle on the group
	wg.Add(1)
	spawn func() {
		g := c.Get().Lock()
		*g.Get() += 1
		w.Done()
	}()
}

wg.Wait()
fmt.Println(*counter.Get().Lock().Get()) // 4
# }
```

```text
4
```

## The guard

The guard is what makes the lock safe to use. It holds a borrow of the value, so it is tied to the lock and the scope that took it. The borrow rules refuse each of these, with the message those rules give:

- keeping it in a struct;
- sending it;
- capturing it in a `spawn`;
- binding the value of a lock the statement drops, `n := m.Lock().Get()`.

Since the value is reached only through a guard, touching it without the lock cannot be written at all. The lock is released where the guard's scope ends, so a block, or a function of its own, bounds the critical section.

Each of these types is made with its `New` function, and none has a zero value. `var m sync.Mutex<int>` is refused, since a lock with nothing behind it could only fail when used ([No empty values](/book/18-no-empty-values/)).

`WaitGroup.Add` and `Done` return `false`, leaving the count as it was, for a count that would go below zero.

Each lock is reached through its own handle, so tasks taking locks of their own never wait on one another.

## Counting at scale: `sync.Sharded`

A `Counter` every task adds to is one cache line, which the cores take from one another on every add. Four tasks adding 100,000 times each to one `Counter` take about ten times as long as four tasks adding to counters of their own.

**`sync.Sharded<T>`** holds a value in pieces instead, one for each core, each on a cache line of its own:

- `sync.NewSharded(f)` makes the pieces, calling `f` once for each.
- `Shard()` lends the piece of the core the task is running on.
- `range ref` walks every piece, which is how a total is read.

```snello title="sharded.snello"
# package main
#
# import (
# 	"fmt"
# 	"sync"
# )
#
var hits = sync.NewSharded(func() sync.Counter { return sync.NewCounter(0) })

func served() {
	hits.Shard().Add(1) // the piece of this core: no other core writes its line
}

func total() int {
	n := 0
	for c := range ref hits {
		n += c.Load()
	}

	return n
}
#
# func main() {
# 	served()
# 	served()
# 	fmt.Println(total())
# }
```

A piece changes only through what it holds, as any value tasks share does. So a piece is a `Counter`, an `Atomic`, a lock, or a struct of them, `struct Stats { hits sync.Counter; bytes sync.Counter }`. A `Sharded<int>` can only be read: with `plain := sync.NewSharded(func() int { return 0 })`, `*plain.Shard() += 1` is refused, as every write through a `ref` is.

A task may move to another core at any point where it can be switched, so it may add to the piece of the core it left. That costs the add a contended line, and loses nothing, since the add is the piece's own atomic step.

A total read while tasks still add is no single moment's count, since each piece is read at its own moment. It is exact once the tasks adding have stopped, after a `WaitGroup`'s `Wait`, say.

That is the trade: adds that scale with the cores, for reads that visit every piece.

| The value | Use |
|---|---|
| written often and read seldom: requests served, bytes sent, errors seen | `Sharded` |
| read as often as it is written | a `Counter` |
| read exactly while it changes, such as a balance | a lock |

A `Sharded` has no zero value either; one comes only from `NewSharded`.
