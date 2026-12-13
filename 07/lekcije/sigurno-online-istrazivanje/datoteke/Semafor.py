# -*- coding: utf-8 -*-
# Izazov: promijeni trajanje svjetla ili dodaj novu sekvencu.
import turtle

prozor = turtle.Screen()
prozor.title("Semafor")
prozor.bgcolor("#203040")
svjetla = []
for y in (80, 0, -80):
    t = turtle.Turtle()
    t.shape("circle")
    t.shapesize(2.5)
    t.penup()
    t.goto(0, y)
    t.color("gray")
    svjetla.append(t)

boje = ["red", "yellow", "green"]
trajanja = [3000, 1000, 3000]

# Funkcija prikazuje jedno svjetlo i zakazuje sljedece.
def prikazi(i):
    for t in svjetla:
        t.color("gray")
    svjetla[i].color(boje[i])
    prozor.ontimer(lambda: prikazi((i + 1) % 3), trajanja[i])

prikazi(0)
turtle.done()
