"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import type { Member } from "@/config/types";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { Users2Icon } from "lucide-react";

interface MembersListProps {
  data: Member[];
  total: number;
}

export const MembersList = ({ data, total }: MembersListProps) => {
  const { workspaceId } = useParams<{ workspaceId: string }>();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold tracking-tight flex items-center gap-2">
          Members
          <span className="text-muted-foreground font-normal">({total})</span>
        </CardTitle>
        <CardDescription>Overview of all your members.</CardDescription>
        <CardAction>
          <Button variant="muted" size="icon-xs" asChild>
            <Link href={`/workspaces/${workspaceId}/members`}>
              <Users2Icon className="size-4" />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>

      <div className="px-6">
        <Separator />
      </div>

      <CardContent className="flex flex-col gap-6 pt-4">
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((member) => (
            <li key={member.$id}>
              <Item
                variant="outline"
                className="bg-background border hover:border-foreground/20 transition rounded-md"
              >
                <ItemMedia variant="image" className="rounded-full">
                  <GeneratedAvatar
                    seed={member.name}
                    variant="initials"
                    className="size-12"
                  />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle className="font-medium line-clamp-1">
                    {member.name}
                  </ItemTitle>
                  <ItemDescription className="text-sm truncate line-clamp-1">
                    {member.email}
                  </ItemDescription>
                </ItemContent>
              </Item>
            </li>
          ))}

          <li className="text-sm text-muted-foreground text-center py-4 hidden first-of-type:block">
            No members found
          </li>
        </ul>
      </CardContent>
    </Card>
  );
};
