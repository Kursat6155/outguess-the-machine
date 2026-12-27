# How unpredictable do you need to be?

Prerequisites: averages for part 1, fractions for part 2, logarithms for part 4.

## 1. The game

There are three gates, worth 3, 4 and 6 points. In each round you guard one gate and the attacker hits one, without seeing the other's choice. If the attacked gate is unguarded you lose its value. Otherwise you lose nothing.

If you always guard the big gate, the attacker learns it and hits the middle gate: 4 points a round. If you guard all gates equally often, the attacker hits the big gate and succeeds two times out of three: again 4 points. Can you do better?

## 2. The fair odds for the guard

Guard gate $i$ with probability $p_i$. An attack on gate $i$ then costs you $v_i(1 - p_i)$ on average. The attacker looks for the largest of these three numbers. So push it down by making all three equal to some value $V$:

$$v_i(1 - p_i) = V \quad\Longrightarrow\quad p_i = 1 - \frac{V}{v_i}$$

The probabilities add up to 1, which fixes $V$:

$$V = \frac{2}{\frac13 + \frac14 + \frac16} = \frac{8}{3} \approx 2.67$$

| Gate | Value | Guard it | Loss if attacked |
| --- | ---: | ---: | ---: |
| Small | 3 | 1/9 | 8/3 |
| Middle | 4 | 1/3 | 8/3 |
| Big | 6 | 5/9 | 8/3 |

**First guarantee.** With these odds every attack costs the same. The attacker may know your odds, study you for years and own a supercomputer. The average stays at $8/3$ per round. What the attacker must not know is the result of the next roll.

## 3. The fair odds for the attacker

Can an even smarter guard lose less than $8/3$? Let the attacker hit gate $i$ with probability $q_i$, proportional to $1/v_i$: that gives 4/9, 1/3 and 2/9. Then $q_i v_i = 4/3$ for each gate. Whichever gate you guard, you save $4/3$ and lose the other two shares:

$$2\cdot\frac43 = \frac83$$

**Second guarantee.** Against this attacker every guard loses $8/3$ on average.

The two guarantees meet at the same number, so neither side can improve on it. This is the minimax theorem of von Neumann in a small case, and we have proved the case by hand.

**A surprise.** The best attacker hits the *least* valuable gate most often. It is the gate that you can afford to guard least.

## 4. A machine that learns

The attacker of part 3 never loses, but it also never profits from your habits. The machine in the game does both. It has seven experts. Six look for a habit, such as "what you do after your last two gates" or "what you do after the last attack". Each guesses your next gate and recommends the best attack against that guess. The seventh recommends the fair odds.

After each round, every expert gets the points $x$ that its advice would have earned on average. The machine follows expert $e$ with a weight that grows with its total points $G_e$:

$$w_e \propto e^{\eta G_e}, \qquad \eta = 0.15$$

This method is called *Hedge* or *exponential weights*. A classical theorem says: for points between 0 and $M$, after $T$ rounds the machine's own total falls short of the best expert's total by at most

$$\frac{\ln N}{\eta} + \frac{\eta\thinspace T M^2}{8}$$

**Why.** Follow $W = \sum_e e^{\eta G_e}$. It starts at $N$ and ends at least at $e^{\eta G_{\mathrm{best}}}$. In each round it is multiplied by the weighted average of $e^{\eta x}$, and Hoeffding's lemma bounds that by $e^{\eta m + \eta^2 M^2/8}$, where $m$ is the machine's own average gain in the round. Take logarithms, add up the rounds and divide by $\eta$. ∎

**Third guarantee.** The seventh expert earns exactly $8/3$ in every round, whatever you do. With $N = 7$, $M = 6$ and $T = 75$, the loss per round therefore satisfies

$$\text{loss} \ge \frac83 - \frac{\ln 7}{0.15\cdot 75} - \frac{0.15\cdot 36}{8} = 1.819$$

This holds for every sequence of guards, not only on average over many games. "Loss" means the expected loss given the machine's odds in each round. The points you see also contain the luck of the attack draw.

## 5. The open gap

| Guard | Loss per round |
| --- | ---: |
| Equal odds | 3.72 |
| Fair dice | 2.67 |
| A bot that runs a copy of the machine | 2.447 |
| Proven floor | 1.819 |

The machine learns, so its odds depend on the past, and whoever knows its code can calculate them. That is why the insider bot beats dice. We do not know how far below 2.447 one can go. Looking two or three rounds ahead did not help in our tests, on smaller samples. The truth lies between 1.819 and 2.447, and a better bot or a sharper proof would narrow it.

## 6. From the game to patrols

Real security problems have more targets than guards, different kinds of attackers and an attacker who watches before striking. They are called Stackelberg security games, and software for them has scheduled checkpoints at Los Angeles International Airport. The core idea is the one above: choose the odds so that no target is a better choice for the attacker than another, then really draw at random.

Our game leaves out much: both sides value the gates equally, a guarded gate is perfectly safe, and the numbers are exact. In practice the values are estimates, and the odds are only as good as they are.

## Sources

- J. von Neumann, "Zur Theorie der Gesellschaftsspiele", *Mathematische Annalen* 100 (1928): the minimax theorem.
- Y. Freund, R. E. Schapire, "A decision-theoretic generalization of on-line learning and an application to boosting", *Journal of Computer and System Sciences* 55 (1997): the Hedge method.
- J. Pita and co-workers, ["Using Game Theory for Los Angeles Airport Security"](https://ojs.aaai.org/index.php/aimagazine/article/view/2173), *AI Magazine* 30 (2009).
