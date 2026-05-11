from django.db import models
from django.conf import settings

class Cat(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)

    name = models.CharField(max_length=100, verbose_name="Имя")
    age = models.IntegerField(verbose_name="Возраст")
    breed = models.CharField(max_length=100, verbose_name="Порода")
    hair_length = models.IntegerField(default=5, verbose_name="Длина шерсти")

    def __str__(self):
        return f"{self.name} ({self.owner.username})"